# Lajo Store OS — Purchase Engine Foundation
## Enterprise Architecture & Technical Specification (Phase 12)

This architectural specification defines the **Purchase Engine Foundation** (Procurement Domain) for Lajo Store OS. The Purchase Engine is the authoritative system governing the supplier lifecycle, purchase requisitions, RFQs, quote comparisons, purchase orders, goods receipt notes (GRN), invoice matching, purchase returns, and landed cost allocations.

To enforce strict architectural boundaries and prevent cross-module database coupling, the Purchase Engine **never directly modifies stock tables or reads customer orders**. All inventory movements occur through the public **Inventory SDK**, and catalog validations are performed via the **Catalog Engine APIs**.

---

## 1. Procurement Domain Architecture

The Purchase Engine is designed around **Domain-Driven Design (DDD)** and **Clean Architecture (Hexagonal)** principles, ensuring business rules (such as 3-Way matching logic, RFQ closure deadlines, and approval workflows) remain completely decoupled from specific database technology, messaging brokers, or transport layers.

### 1.1 Core Domain Engine Modules

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                            LAJO PURCHASE ENGINE CORE                             │
├─────────────────────────┬───────────────────────────┬────────────────────────────┤
│ 🏢 Supplier Engine      │ 📝 Purchase Request (PR)  │ 📡 RFQ Engine              │
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ ⚖️ Quotation Engine     │ 📊 Quotation Comparison   │ 🛍️ Purchase Order (PO)     │
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ 📦 Goods Receipt (GRN)  │ 🧾 Supplier Invoice (3WM) │ 🔄 Purchase Return Engine  │
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ 🚢 Landed Cost Engine   │ 📈 Procurement Analytics  │ 🔐 Approval Workflow Engine│
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ 🔌 Purchase SDK & API   │ 🔔 Purchase Event Engine  │ 📝 Audit & Ledger Portal   │
└─────────────────────────┴───────────────────────────┴────────────────────────────┘
```

1. **Supplier Engine**: Serves as the master domain for Supplier Profiles, containing contacts, groups, categorization, credit levels, banking credentials, tax identifiers (GST/VAT), vendor scores, and status flags.
2. **Purchase Request (PR)**: Internal workflow for initiating requisitions from branches, departments, or warehouses, carrying budget markers and approval tiers.
3. **RFQ Engine**: Solicits structured bids from multiple suppliers for specific items/quantities, with strict deadline tracking and attachment supports.
4. **Quotation Engine**: Houses received vendor bids, managing currencies, custom discounts, delivery lead times, and bid validities.
5. **Quotation Comparison Engine**: Compares submitted quotes across price, lead time, and vendor ratings, generating recommendation scores and documenting award justifications.
6. **Purchase Order (PO)**: Formally binds the supplier, containing version histories, tax schemes, delivery schedules, payment schedules, and strict multi-level state-machines.
7. **Goods Receipt Note (GRN)**: Handles physical arrivals, processing partial intake, reject reasons, damaged counts, and triggering quality control (QC). On receipt, it coordinates with the **Inventory SDK** to credit warehouses.
8. **Supplier Invoice Engine**: Runs a strict Three-Way Matching (3WM) routine (PO vs. GRN vs. Invoice) to verify quantities, unit costs, and tax entries before notifying finance.
9. **Purchase Return Engine**: Audits outbound returns, tracking replacement requests, credit notes, or refunds, while calling the **Inventory SDK** to register warehouse stock deductions.
10. **Landed Cost Engine**: Allocates ancillary charges (freight, insurance, customs, local handling) back to received item values using volume or value rules to calculate accurate unit costs.
11. **Procurement Analytics**: Aggregates historical metrics (supplier lead-time slippage, order volume trends, pricing drift, budget consumption) to drive business decisions.
12. **Approval Workflow Engine**: Standardizes multi-layered sign-offs based on amount thresholds, cost centers, initiating branches, and hierarchical roles.
13. **Purchase Event Engine**: Publishes transaction-level messages (Outbox Pattern) for integration across other domains (Finance, CRM, Auditing).

---

### 1.2 Separation of Concerns & Boundary Mapping

* **Product Catalog (Catalog Engine)**: The Purchase Engine does not own product descriptions, brand definitions, or marketing assets. It references Catalog Product UUIDs and Variant UUIDs, calling the Catalog Engine for master SKU lookups and validation checks.
* **Stock & Facility Management (Inventory Engine)**: The Purchase Engine does not touch `inventory_items` or `stock_ledger` tables directly. Physical item arrivals (GRN) or dispatches (Purchase Returns) are piped into the public **Inventory SDK** as transactional ledger instructions.
* **Finance & General Ledger (Accounting Engine)**: The Purchase Engine verifies supplier invoices (3WM) and creates payment recommendations, but does not manage treasury, cash-out workflows, or the primary corporate chart of accounts.

---

## 2. Folder Structure

The layout separates pure business logic from database schema representations and external communication layers, facilitating clean integration and testing:

```
lajo-purchase-engine/
├── src/
│   ├── domain/                         # Pure Business Logic (Zero framework dependencies)
│   │   ├── aggregates/                 # Core domain aggregates (PurchaseOrderAggregate, SupplierAggregate)
│   │   ├── entities/                   # Domain entities (PurchaseRequest, RFQ, SupplierQuotation, GRN)
│   │   ├── value-objects/              # Immutable structures (LandedCostRule, ThreeWayMatchResult, ContactDetails)
│   │   ├── exceptions/                 # Core exceptions (InvalidQuotationException, UnderReceiptException)
│   │   ├── events/                     # Typed Domain Events (POApprovedEvent, ThreeWayMatchFailedEvent)
│   │   └── repositories/               # Repository interfaces (Contracts for persistence layers)
│   │
│   ├── application/                    # Use Cases, DTOs, and Workflows Orchestration
│   │   ├── use-cases/                  # Handler classes (CreatePO, ApproveQuotation, ProcessGRN)
│   │   ├── dtos/                       # Structured payload contracts for ingress/egress data
│   │   ├── services/                   # Internal business coordination (ThreeWayMatchingService)
│   │   └── sdk/                        # Purchase SDK (Facade exposed to adjacent Lajo Store OS domains)
│   │       ├── contracts/              # Interfaces for programmatic access
│   │       └── purchase-sdk.ts         # Main entry point for inter-module procurement queries
│   │
│   ├── infrastructure/                 # Databases, messaging, caches, and adapters
│   │   ├── persistence/                # PostgreSQL schematics configured in Drizzle
│   │   │   └── drizzle/
│   │   │       ├── schema.ts           # PostgreSQL relational tables
│   │   │       └── migrations/         # Migration scripts
│   │   ├── repositories/               # Concrete repositories implementations
│   │   ├── outbox/                     # Transactional outbox pattern poller for reliable events delivery
│   │   └── external/                   # Integration client adapters (InventorySDKAdapter, CatalogClient)
│   │
│   └── presentation/                   # API entryways
│       ├── controllers/                # REST Controllers (v1) for Procurement modules
│       ├── middlewares/                # Tenant-isolation validation, RBAC checks
│       └── serializers/                # JSON output serializers
```

---

## 3. PostgreSQL Schema

The schema design utilizes PostgreSQL to guarantee absolute transactionality, immutable auditing logs, version-locking for concurrent approvals, and multi-tenant isolation.

```sql
-- -----------------------------------------------------
-- DATABASE SCHEMA: LAJO STORE OS PURCHASE ENGINE
-- -----------------------------------------------------

-- Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. SUPPLIER GROUPS
CREATE TABLE supplier_groups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(100) NOT NULL, -- e.g., 'DOMESTIC-MFG'
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    CONSTRAINT uq_tenant_group_code UNIQUE (tenant_id, code)
);
CREATE INDEX idx_sup_groups_tenant ON supplier_groups(tenant_id);

-- 2. SUPPLIERS TABLE
CREATE TABLE suppliers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    group_id UUID REFERENCES supplier_groups(id) ON DELETE RESTRICT,
    code VARCHAR(100) NOT NULL, -- e.g., 'SUP-NIKE-INC'
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL DEFAULT 'manufacturer', -- manufacturer, distributor, service_provider
    status VARCHAR(50) NOT NULL DEFAULT 'active', -- active, inactive, blacklisted, probation
    
    -- Tax & Financials
    tax_identifier VARCHAR(100), -- GSTIN / VAT number
    payment_terms_days INT NOT NULL DEFAULT 30, -- credit period days
    credit_limit DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    bank_account_details JSONB DEFAULT '{}'::jsonb, -- encrypted/masked banking parameters
    
    -- Rating & Performance
    performance_score DECIMAL(5, 2) NOT NULL DEFAULT 100.00, -- rating out of 100
    
    -- Contact & Addresses
    primary_email VARCHAR(255) NOT NULL,
    primary_phone VARCHAR(50) NOT NULL,
    addresses JSONB NOT NULL DEFAULT '[]'::jsonb, -- Multi-address support (billing, shipping, warehouse)
    contacts JSONB NOT NULL DEFAULT '[]'::jsonb, -- Multiple contact persons list
    
    custom_metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    CONSTRAINT uq_tenant_supplier_code UNIQUE (tenant_id, code)
);
CREATE INDEX idx_suppliers_tenant ON suppliers(tenant_id);
CREATE INDEX idx_suppliers_lookup ON suppliers(tenant_id, code) WHERE deleted_at IS NULL;

-- 3. PURCHASE REQUESTS (PR)
CREATE TABLE purchase_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    pr_number VARCHAR(100) UNIQUE NOT NULL, -- e.g. 'PR-20260716-0001'
    department_id UUID, -- department making request
    warehouse_id UUID,  -- destination warehouse requested for
    priority VARCHAR(50) NOT NULL DEFAULT 'medium', -- low, medium, high, critical
    status VARCHAR(50) NOT NULL DEFAULT 'draft', -- draft, pending_approval, approved, rejected, close
    
    budget_reference_code VARCHAR(100),
    expected_delivery_date TIMESTAMP WITH TIME ZONE,
    initiator_id VARCHAR(255) NOT NULL,
    approver_id VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);
CREATE INDEX idx_pr_tenant ON purchase_requests(tenant_id);
CREATE INDEX idx_pr_status ON purchase_requests(status);

-- 4. PURCHASE REQUEST ITEMS
CREATE TABLE purchase_request_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pr_id UUID NOT NULL REFERENCES purchase_requests(id) ON DELETE CASCADE,
    product_id UUID NOT NULL, -- Catalog reference
    variant_id UUID,
    sku VARCHAR(100) NOT NULL,
    qty_requested DECIMAL(15, 4) NOT NULL,
    estimated_unit_cost DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. REQUEST FOR QUOTATIONS (RFQ)
CREATE TABLE rfqs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    rfq_number VARCHAR(100) UNIQUE NOT NULL, -- e.g. 'RFQ-20260716-0002'
    title VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'draft', -- draft, sent, closed, completed
    deadline TIMESTAMP WITH TIME ZONE NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. RFQ RECIPIENT SUPPLIERS
CREATE TABLE rfq_suppliers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rfq_id UUID NOT NULL REFERENCES rfqs(id) ON DELETE CASCADE,
    supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE RESTRICT,
    sent_at TIMESTAMP WITH TIME ZONE,
    response_received_at TIMESTAMP WITH TIME ZONE
);

-- 7. RFQ ITEMS
CREATE TABLE rfq_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rfq_id UUID NOT NULL REFERENCES rfqs(id) ON DELETE CASCADE,
    product_id UUID NOT NULL,
    variant_id UUID,
    sku VARCHAR(100) NOT NULL,
    qty_required DECIMAL(15, 4) NOT NULL
);

-- 8. SUPPLIER QUOTATIONS
CREATE TABLE supplier_quotations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    rfq_id UUID REFERENCES rfqs(id) ON DELETE SET NULL,
    supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE RESTRICT,
    quote_reference_number VARCHAR(100) NOT NULL, -- Supplier's quote number
    
    status VARCHAR(50) NOT NULL DEFAULT 'submitted', -- submitted, accepted, rejected, expired
    valid_until TIMESTAMP WITH TIME ZONE NOT NULL,
    lead_time_days INT NOT NULL DEFAULT 7,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    exchange_rate DECIMAL(15, 6) NOT NULL DEFAULT 1.000000,
    
    total_tax DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    total_discount DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    grand_total DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    
    terms_conditions TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_quotes_rfq ON supplier_quotations(rfq_id);
CREATE INDEX idx_quotes_supplier ON supplier_quotations(supplier_id);

-- 9. SUPPLIER QUOTATION ITEMS
CREATE TABLE supplier_quotation_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quotation_id UUID NOT NULL REFERENCES supplier_quotations(id) ON DELETE CASCADE,
    product_id UUID NOT NULL,
    variant_id UUID,
    sku VARCHAR(100) NOT NULL,
    qty_offered DECIMAL(15, 4) NOT NULL,
    unit_cost DECIMAL(15, 4) NOT NULL,
    tax_percent DECIMAL(5, 2) DEFAULT 0.00,
    discount_amount DECIMAL(15, 4) DEFAULT 0.0000,
    grand_total DECIMAL(15, 4) NOT NULL
);

-- 10. PURCHASE ORDERS (PO)
CREATE TABLE purchase_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    po_number VARCHAR(100) UNIQUE NOT NULL, -- e.g. 'PO-20260716-0034'
    supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE RESTRICT,
    quotation_id UUID REFERENCES supplier_quotations(id) ON DELETE SET NULL,
    warehouse_id UUID NOT NULL, -- delivery destination node
    
    status VARCHAR(50) NOT NULL DEFAULT 'draft', -- draft, pending_approval, approved, sent, partial, completed, cancelled, rejected
    payment_status VARCHAR(50) NOT NULL DEFAULT 'unpaid', -- unpaid, partially_paid, paid
    expected_delivery_date TIMESTAMP WITH TIME ZONE,
    
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    exchange_rate DECIMAL(15, 6) NOT NULL DEFAULT 1.000000,
    total_tax DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    total_discount DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    total_landed_costs DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    grand_total DECIMAL(15, 4) NOT NULL DEFAULT 0.0000, -- dynamic total of items + taxes - disc
    
    initiator_id VARCHAR(255) NOT NULL,
    approver_id VARCHAR(255),
    terms_conditions TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    version INT NOT NULL DEFAULT 1 -- optimistic concurrency lock
);
CREATE INDEX idx_po_tenant ON purchase_orders(tenant_id);
CREATE INDEX idx_po_supplier ON purchase_orders(supplier_id);
CREATE INDEX idx_po_status ON purchase_orders(status);

-- 11. PURCHASE ORDER ITEMS
CREATE TABLE purchase_order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    po_id UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL,
    variant_id UUID,
    sku VARCHAR(100) NOT NULL,
    qty_ordered DECIMAL(15, 4) NOT NULL,
    qty_received DECIMAL(15, 4) NOT NULL DEFAULT 0.0000, -- tracks deliveries over time
    qty_invoiced DECIMAL(15, 4) NOT NULL DEFAULT 0.0000, -- tracks invoice entries over time
    unit_cost DECIMAL(15, 4) NOT NULL, -- standard cost in PO currency
    tax_percent DECIMAL(5, 2) DEFAULT 0.00,
    discount_amount DECIMAL(15, 4) DEFAULT 0.0000,
    allocated_landed_cost DECIMAL(15, 4) DEFAULT 0.0000, -- calculated via landed cost engine
    grand_total DECIMAL(15, 4) NOT NULL
);

-- 12. GOODS RECEIPT NOTES (GRN)
CREATE TABLE goods_receipt_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    grn_number VARCHAR(100) UNIQUE NOT NULL, -- e.g. 'GRN-20260716-1200'
    po_id UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE RESTRICT,
    warehouse_id UUID NOT NULL,
    
    status VARCHAR(50) NOT NULL DEFAULT 'draft', -- draft, completed, returned
    carrier_delivery_reference VARCHAR(100), -- delivery challan / waybill no.
    received_by VARCHAR(255) NOT NULL,
    inspected_by VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_grn_po ON goods_receipt_notes(po_id);
CREATE INDEX idx_grn_tenant ON goods_receipt_notes(tenant_id);

-- 13. GOODS RECEIPT NOTE ITEMS (Quantities inspection and quarantines)
CREATE TABLE goods_receipt_note_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    grn_id UUID NOT NULL REFERENCES goods_receipt_notes(id) ON DELETE CASCADE,
    po_item_id UUID NOT NULL REFERENCES purchase_order_items(id) ON DELETE RESTRICT,
    product_id UUID NOT NULL,
    variant_id UUID,
    sku VARCHAR(100) NOT NULL,
    
    qty_received DECIMAL(15, 4) NOT NULL, -- total physical arrived
    qty_accepted DECIMAL(15, 4) NOT NULL, -- passed QC, added to available stock
    qty_rejected DECIMAL(15, 4) NOT NULL DEFAULT 0.0000, -- failed QC, held for supplier pickup
    qty_damaged DECIMAL(15, 4) NOT NULL DEFAULT 0.0000, -- arrived damaged, put in damaged inventory
    
    unit_cost DECIMAL(15, 4) NOT NULL, -- purchase cost from PO
    notes TEXT
);

-- 14. SUPPLIER INVOICES (3-Way Matching ledger)
CREATE TABLE supplier_invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    invoice_number VARCHAR(100) NOT NULL, -- e.g. 'INV-SUP-98124' (Supplier's physical invoice ID)
    supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE RESTRICT,
    po_id UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE RESTRICT,
    
    invoice_date DATE NOT NULL,
    due_date DATE NOT NULL,
    match_status VARCHAR(50) NOT NULL DEFAULT 'pending', -- pending, matched, discrepancy, bypassed
    payment_status VARCHAR(50) NOT NULL DEFAULT 'unpaid', -- unpaid, partial, paid
    
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    exchange_rate DECIMAL(15, 6) NOT NULL DEFAULT 1.000000,
    total_tax DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    total_discount DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    grand_total DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    
    discrepancy_details JSONB DEFAULT '{}'::jsonb, -- logs match delta highlights
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tenant_supplier_invoice UNIQUE (tenant_id, supplier_id, invoice_number)
);
CREATE INDEX idx_invoices_matching ON supplier_invoices(tenant_id, match_status);

-- 15. LANDED COST ALLOCATIONS
CREATE TABLE landed_costs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    po_id UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
    grn_id UUID REFERENCES goods_receipt_notes(id) ON DELETE SET NULL,
    
    cost_type VARCHAR(100) NOT NULL, -- freight, insurance, custom_duty, handling, warehouse_prep
    amount DECIMAL(15, 4) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    allocation_rule VARCHAR(100) NOT NULL DEFAULT 'by_value', -- by_value, by_quantity, by_volume, by_weight
    
    reference_invoice_id VARCHAR(255), -- reference cost billing document
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 16. PURCHASE RETURNS
CREATE TABLE purchase_returns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    return_number VARCHAR(100) UNIQUE NOT NULL, -- e.g. 'RET-20260716-0012'
    supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE RESTRICT,
    po_id UUID REFERENCES purchase_orders(id) ON DELETE SET NULL,
    grn_id UUID REFERENCES goods_receipt_notes(id) ON DELETE SET NULL,
    
    status VARCHAR(50) NOT NULL DEFAULT 'pending_approval', -- pending_approval, approved, shipped, completed, rejected
    resolution_type VARCHAR(100) NOT NULL DEFAULT 'credit_note', -- replacement, refund, credit_note
    
    initiator_id VARCHAR(255) NOT NULL,
    approver_id VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 17. PURCHASE RETURN ITEMS
CREATE TABLE purchase_return_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    return_id UUID NOT NULL REFERENCES purchase_returns(id) ON DELETE CASCADE,
    product_id UUID NOT NULL,
    variant_id UUID,
    sku VARCHAR(100) NOT NULL,
    qty_returned DECIMAL(15, 4) NOT NULL,
    unit_cost DECIMAL(15, 4) NOT NULL,
    reason_code VARCHAR(100) NOT NULL -- damaged_on_arrival, quality_failed, over_shipped, duplicate_delivery
);

-- 18. TRANSACTIONAL OUTBOX (Microservice Integration Safety)
CREATE TABLE purchase_outbox (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    event_type VARCHAR(255) NOT NULL,
    payload JSONB NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'pending', -- pending, processed, failed
    retry_count INT DEFAULT 0,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP WITH TIME ZONE
);
CREATE INDEX idx_outbox_pending ON purchase_outbox(status) WHERE status = 'pending';
```

---

## 4. Entity Relationship Diagram (ERD)

```
                       ┌───────────────────────┐
                       │    SUPPLIER GROUPS    │
                       └───────────┬───────────┘
                                   │ 1
                                   │
                                   │ *
                       ┌───────────┴───────────┐
                       │       SUPPLIERS       │
                       └───────────┬───────────┘
                                   │
         ┌─────────────────────────┼─────────────────────────┐
         │ 1                       │ 1                       │ 1
         │                         │                         │
         │ *                       │ *                       │ *
┌────────┴─────────┐      ┌────────┴─────────┐      ┌────────┴─────────┐
│PURCHASE_REQUESTS │      │      RFQS        │      │ PURCHASE_ORDERS  │
└────────┬─────────┘      └────────┬─────────┘      └────────┬─────────┘
         │ 1                       │ 1                       │ 1
         │                         │                         │
         │ *                       │ *                       │ *
┌────────┴─────────┐      ┌────────┴─────────┐      ┌────────┴─────────┐
│    PR_ITEMS      │      │    RFQ_ITEMS     │      │     PO_ITEMS     │
└──────────────────┘      └──────────────────┘      └────────┬─────────┘
                                                             │
                                   ┌─────────────────────────┤
                                   │ 1                       │ 1
                                   │                         │
                                   │ *                       │ *
                          ┌────────┴─────────┐      ┌────────┴─────────┐
                          │  GOODS_RECEIPTS  │      │SUPPLIER_INVOICES │
                          └────────┬─────────┘      └──────────────────┘
                                   │ 1
                                   │
                                   │ *
                          ┌────────┴─────────┐
                          │    GRN_ITEMS     │
                          └──────────────────┘
```

---

## 5. API Contracts

Versioned REST interfaces supporting structured parameters and optimistic locks.

### 5.1 POST `/api/v1/purchase/orders` (Create Purchase Order Draft)

#### Request Payload:
```json
{
  "supplierId": "df7ad7f2-1111-471d-a192-389102acbdff",
  "warehouseId": "e331b99a-992a-412e-bc88-d123ab0987f1",
  "expectedDeliveryDate": "2026-08-01T12:00:00.000Z",
  "currency": "INR",
  "notes": "Q3 Storefront sneaker stock replenishment",
  "items": [
    {
      "productId": "8a8f23bf-f311-477d-8951-bdf0cdbcde81",
      "variantId": "c42b232e-11ab-412f-9811-2e11acbd8910",
      "sku": "LAJO-RUN-PRO-RED-08",
      "qtyOrdered": 100.0000,
      "unitCost": 3500.0000,
      "taxPercent": 18.00,
      "discountAmount": 0.0000
    }
  ]
}
```

#### Success Response (`201 Created`):
```json
{
  "success": true,
  "data": {
    "poId": "b11a9ada-c92a-4dff-bfd2-1110029acff6",
    "poNumber": "PO-20260716-0034",
    "status": "draft",
    "currency": "INR",
    "grandTotal": 413000.0000,
    "version": 1
  }
}
```

---

### 5.2 POST `/api/v1/purchase/orders/:id/approve` (Approve PO via Version Token)

Protects against race-conditions when multiple stakeholders are editing or reviewing procurement budgets.

#### Request Payload:
```json
{
  "approverId": "usr_mgr_singh99",
  "version": 1,
  "notes": "Budget allocation confirmed under Q3 CapEx"
}
```

#### Success Response (`200 OK`):
```json
{
  "success": true,
  "data": {
    "poId": "b11a9ada-c92a-4dff-bfd2-1110029acff6",
    "poNumber": "PO-20260716-0034",
    "status": "approved",
    "approverId": "usr_mgr_singh99",
    "version": 2
  }
}
```

---

### 5.3 POST `/api/v1/purchase/goods-receipts` (Execute GRN Intake and QC check)

Coordinates quality controls and automatically commands stock balance adjustments in the Inventory Engine.

#### Request Payload:
```json
{
  "poId": "b11a9ada-c92a-4dff-bfd2-1110029acff6",
  "warehouseId": "e331b99a-992a-412e-bc88-d123ab0987f1",
  "carrierDeliveryReference": "WAYBILL-EX-99812A",
  "receivedBy": "staff_wh_gupta",
  "inspectedBy": "qc_wh_kumar",
  "items": [
    {
      "poItemId": "912a7fa7-bbbb-4d22-bc01-9281adcf8191",
      "productId": "8a8f23bf-f311-477d-8951-bdf0cdbcde81",
      "variantId": "c42b232e-11ab-412f-9811-2e11acbd8910",
      "sku": "LAJO-RUN-PRO-RED-08",
      "qtyReceived": 100.0000,
      "qtyAccepted": 98.0000,
      "qtyRejected": 2.0000,
      "qtyDamaged": 0.0000,
      "unitCost": 3500.0000
    }
  ],
  "notes": "2 units rejected due to minor scratch on outer sole mesh. Standard QC checks passed."
}
```

#### Success Response (`201 Created`):
```json
{
  "success": true,
  "data": {
    "grnId": "0e99ab11-88fc-42de-bcc1-0298acbd1200",
    "grnNumber": "GRN-20260716-1200",
    "status": "completed",
    "acceptedQty": 98.0000,
    "rejectedQty": 2.0000,
    "inventoryUpdateDispatched": true
  }
}
```

---

## 6. Service Layer Design

TypeScript definitions orchestrating procurement logic pipelines and matches.

```typescript
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Supplier, PurchaseOrder, GoodsReceiptNote, SupplierInvoice } from "../../types/store";

export interface CreatePODTO {
  supplierId: string;
  warehouseId: string;
  expectedDeliveryDate?: string;
  currency: string;
  exchangeRate?: number;
  notes?: string;
  items: Array<{
    productId: string;
    variantId?: string;
    sku: string;
    qtyOrdered: number;
    unitCost: number;
    taxPercent?: number;
    discountAmount?: number;
  }>;
}

export interface MatchInvoiceDTO {
  supplierId: string;
  invoiceNumber: string;
  poId: string;
  invoiceDate: string;
  dueDate: string;
  totalTax: number;
  totalDiscount: number;
  grandTotal: number;
  items: Array<{
    sku: string;
    qtyInvoiced: number;
    unitCostInvoiced: number;
  }>;
}

/**
 * Service orchestrating the core procurement pathways
 */
export interface IPurchaseOrderService {
  createPO(tenantId: string, initiatorId: string, dto: CreatePODTO): Promise<PurchaseOrder>;
  approvePO(tenantId: string, poId: string, approverId: string, expectedVersion: number): Promise<boolean>;
  sendPOToSupplier(tenantId: string, poId: string): Promise<boolean>;
  cancelPO(tenantId: string, poId: string, notes: string): Promise<boolean>;
}

export interface IGoodsReceiptService {
  createGRN(tenantId: string, grnPayload: any): Promise<GoodsReceiptNote>;
  performQualityCheck(tenantId: string, grnId: string, qcReports: any): Promise<boolean>;
}

export interface IInvoiceMatchingService {
  /**
   * Evaluates Three-Way-Matching (PO quantities vs GRN accepted counts vs Invoice total values)
   */
  evaluateThreeWayMatch(tenantId: string, dto: MatchInvoiceDTO): Promise<{
    isMatched: boolean;
    discrepancyType?: "qty_over_ordered" | "qty_over_received" | "cost_mismatch" | "tax_discrepancy";
    varianceAmount: number;
    matchedInvoice: SupplierInvoice;
  }>;
}
```

---

## 7. Repository Interfaces

Preserves isolation of business logic by wrapping data stores.

```typescript
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Supplier, PurchaseOrder, GoodsReceiptNote, SupplierInvoice } from "../entities";

export interface ISupplierRepository {
  findById(id: string): Promise<Supplier | null>;
  findByCode(tenantId: string, code: string): Promise<Supplier | null>;
  save(supplier: Supplier): Promise<void>;
  updatePerformanceRating(id: string, newScore: number): Promise<void>;
}

export interface IPurchaseOrderRepository {
  findById(id: string): Promise<PurchaseOrder | null>;
  findByNumber(tenantId: string, poNumber: string): Promise<PurchaseOrder | null>;
  save(po: PurchaseOrder): Promise<void>;
  updateStatusAndVersion(
    poId: string,
    newStatus: string,
    expectedVersion: number
  ): Promise<boolean>; // Resolves concurrency anomalies
}

export interface IGoodsReceiptRepository {
  saveGRN(grn: GoodsReceiptNote): Promise<void>;
  findById(grnId: string): Promise<GoodsReceiptNote | null>;
  getAccumulatedReceiptsForPO(poId: string): Promise<GoodsReceiptNote[]>;
}
```

---

## 8. Domain Events

Outbox events safely written during operations transactions to alert adjacent systems.

```typescript
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface IPurchaseDomainEvent {
  eventId: string;
  eventName: string;
  occurredOn: Date;
  tenantId: string;
}

export interface PurchaseRequestCreatedEvent extends IPurchaseDomainEvent {
  eventName: "PurchaseRequestCreated";
  prId: string;
  prNumber: string;
  departmentId?: string;
}

export interface RFQIssuedEvent extends IPurchaseDomainEvent {
  eventName: "RFQIssued";
  rfqId: string;
  rfqNumber: string;
  recipientsCount: number;
}

export interface QuotationSubmittedEvent extends IPurchaseDomainEvent {
  eventName: "QuotationSubmitted";
  quotationId: string;
  supplierId: string;
  grandTotal: number;
}

export interface PurchaseOrderApprovedEvent extends IPurchaseDomainEvent {
  eventName: "PurchaseOrderApproved";
  poId: string;
  poNumber: string;
  supplierId: string;
  grandTotal: number;
}

export interface GRNCompletedEvent extends IPurchaseDomainEvent {
  eventName: "GRNCompleted";
  grnId: string;
  grnNumber: string;
  poId: string;
  acceptedItemsCount: number;
}

export interface SupplierInvoiceMatchedEvent extends IPurchaseDomainEvent {
  eventName: "SupplierInvoiceMatched";
  invoiceId: string;
  invoiceNumber: string;
  supplierId: string;
  matchScore: "exact" | "discrepancy_resolved";
}

export interface PurchaseReturnedEvent extends IPurchaseDomainEvent {
  eventName: "PurchaseReturned";
  returnId: string;
  returnNumber: string;
  supplierId: string;
  refundAmountExpected: number;
}
```

---

## 9. Purchase SDK Design

Exposed programmatic facade allowing adjacent engines (such as ERP dashboard analytics, POS modules, and core CRM planners) to retrieve vendor analytics without opening raw schemas.

```typescript
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SDKSupplierSummary {
  supplierId: string;
  code: string;
  name: string;
  ratingScore: number;
  activeOrdersCount: number;
  totalSpendYTD: number;
}

export interface SDKActiveProcurementQuery {
  sku: string;
  expectedWarehouseId?: string;
}

export interface SDKActiveProcurementResponse {
  sku: string;
  pendingPOQuantity: number; -- stock expected to arrive
  upcomingExpectedDelivery?: Date;
  originSupplierName: string;
}

export interface ILajoPurchaseSDK {
  /**
   * Retrieves high level performance and financial profiles for a supplier
   */
  getSupplierProfile(tenantId: string, supplierId: string): Promise<SDKSupplierSummary>;

  /**
   * Evaluates if a given SKU is already inbound from an approved PO to optimize stock intake plans
   */
  getInboundProcurementStatus(tenantId: string, req: SDKActiveProcurementQuery): Promise<SDKActiveProcurementResponse[]>;

  /**
   * Programmatically requests stock reordering (e.g. from the Reorder Engine)
   */
  triggerAutoReorderRequest(
    tenantId: string,
    items: Array<{ sku: string; qtyRequired: number; targetWarehouseId: string }>
  ): Promise<{ prNumber: string; success: boolean }>;
}
```

---

## 10. Validation & Matching Rules

1. **Strict Three-Way Matching (3WM) Logic**:
   An invoice is flagged with a `matched` status **only** when all of the following conditions hold:
   * **Quantity Alignment**: Ordered PO Quantity $\ge$ Arrived GRN Quantity $\ge$ Invoiced Quantity.
   * **Unit Pricing Cap**: Physical Invoice Unit Cost $\le$ Approved PO Unit Cost.
   * **Tolerance Margins**: Any value deviation must fall within tenant-configured margins (e.g., pricing variance must be $< 1.5\%$ and total difference must be $< \$100.00$). Deviations above these trigger a `Discrepancy` state and alert the purchasing manager.
2. **Double GRN Safeguard**:
   When physical items arrive, the system calculates historical receipts for that item to ensure the cumulative received quantity does not exceed the ordered cap:
   $$\sum \text{qty\_accepted} + \text{qty\_damaged} \le \text{qty\_ordered}$$
   Over-receipt is blocked unless explicit PO amendments are authorized.
3. **Draft Lock on Dispatches**:
   A GRN cannot be created for a PO in `draft` or `pending_approval` status. The PO must reside in an `approved` or `sent` state.
4. **Outbox-First Eventual Consistency**:
   To prevent failures between SQL writes and integration triggers, the database transaction **must** write the events directly into the `purchase_outbox` table during the same ACID transaction before dispatching events.

---

## 11. Permission Matrix

Role-Based Access Control settings protecting the procurement ledger.

| Operation / Action | Store Super Admin | Purchasing Mgr | WH Receiver | Accounts Payable | Supplier (Portal) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Manage Supplier Profiles** | ✅ Yes | ✅ Yes | ❌ No | ❌ No | ⚠️ Profile Only |
| **Raise Purchase Request (PR)**| ✅ Yes | ✅ Yes | ✅ Yes | ✅ Yes | ❌ No |
| **Issue RFQ / Bids solicitation**| ✅ Yes | ✅ Yes | ❌ No | ❌ No | ❌ No |
| **Approve / Sign PO** | ✅ Yes | ⚠️ Threshold Rule | ❌ No | ❌ No | ❌ No |
| **Record Physical GRN** | ✅ Yes | ❌ No | ✅ Yes | ❌ No | ❌ No |
| **Verify Invoice Match (3WM)** | ✅ Yes | ⚠️ Override Only | ❌ No | ✅ Yes | ❌ No |
| **Authorize returns & claims** | ✅ Yes | ✅ Yes | ⚠️ Report Only | ❌ No | ❌ No |

---

## 12. Future Plugin Strategy

1. **Supplier Portal & Self-Registration Hub**: Enables external vendors to review open RFQs, submit quotation bids directly, and trace PO dispatches through a secure, sandbox-isolated front-end application without read-access to corporate back-office metrics.
2. **Landed Cost Allocation Extensions**: Custom plugins can inject advanced valuation algorithms (e.g., calculating freight duty rates based on container weight-volumes or dynamic maritime transit insurance indexes) to automate allocation schedules during intake.
3. **AI-Powered Procurement Optimization**: Integrates machine learning modules evaluating historic lead-time variances, price fluctuations, and defect rates to score supplier risk, identify potential bottle-necks, and suggest optimal suppliers during the RFQ comparison.
