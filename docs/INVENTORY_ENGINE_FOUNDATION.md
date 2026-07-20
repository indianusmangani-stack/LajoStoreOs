# Lajo Store OS — Inventory Engine Foundation
## Enterprise Architecture & Technical Specification (Phase 11)

This architectural specification defines the **Inventory Engine Foundation** for Lajo Store OS. The Inventory Engine is the authoritative, highly concurrent, and **Single Source of Truth** for all product physical stock availability, warehouses coordination, and ledger accounting.

To preserve strict architectural boundaries and prevent cross-module coupling, the Inventory Engine holds **no catalog product details (names, descriptions, pricing, media) or transaction checkout logs**. It references Catalog Product UUIDs, SKU codes, and Variant UUIDs, serving up stock statuses and availability metrics exclusively through well-defined service layers, domain events, and versioned APIs.

---

## 1. Inventory Domain Architecture

The Inventory Engine is designed using **Domain-Driven Design (DDD)** and **Clean Architecture (Hexagonal)**. This ensures that the core inventory rules (e.g., balance ledger matching, strict reservation timeouts) remain fully decoupled from specific persistence layers (PostgreSQL / Drizzle) and transport layers (HTTP / REST APIs / WebSockets).

### 1.1 Core Domain Engine Modules

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                            LAJO INVENTORY ENGINE CORE                            │
├─────────────────────────┬───────────────────────────┬────────────────────────────┤
│ 📦 Inventory Engine     │ 📖 Stock Ledger           │ 🚚 Stock Movement Engine   │
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ 🔒 Reservation Engine   │ 🗺️ Allocation Engine       │ 🏢 Warehouse Engine        │
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ 🏪 Branch Inventory     │ 🔄 Transfer Engine        │ ⚙️ Adjustment Engine        │
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ 📋 Physical Count Engine│ 📈 Valuation Engine       │ 🔔 Reorder Engine          │
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ ⚠️ Low Stock Engine      │ 📡 Inventory Event Engine │ 🔌 Inventory SDK & API     │
└─────────────────────────┴───────────────────────────┴────────────────────────────┘
```

1. **Inventory Engine**: Tracks active inventory levels, defining the schema structure of an Inventory Item per Tenant, Warehouse, and Branch.
2. **Stock Ledger**: The immutable ledger system. All stock movements (receiving, sales dispatch, adjustments, damages, transfers) must record offsetting double-entry style records. Direct quantity column overrides are strictly forbidden.
3. **Stock Movement Engine**: Core routing engine of items from physical zones, bins, or external shipping docks.
4. **Reservation Engine**: Real-time locking layer for checkout carts, order creations, B2B drafts, or POS stalls, supporting optimistic locking and absolute automated expiry timeouts (TTL).
5. **Allocation Engine**: Determines optimal sourcing of physical units based on customizable rules (FIFO: First-In First-Out, FEFO: First-Expired First-Out, or Priority Warehouse/Branch geographic proximity).
6. **Warehouse Engine**: Manages physical warehouses, tracking volume capacities, types, and supporting zone or bin location extensions.
7. **Branch Inventory**: Isolated brick-and-mortar showrooms, regional POS locations, and local stocks tracking.
8. **Transfer Engine**: Coordinates Warehouse-to-Warehouse, Warehouse-to-Branch, and Branch-to-Branch physical dispatches, packing lists, transit logs, and delivery handshakes.
9. **Adjustment Engine**: Approves inventory variance corrections, shrinkages, loss, damages, and found items with a structured workflow audit log.
10. **Cycle & Physical Count Engine**: Governs scheduled or spontaneous stock take audits, variance calculations, and automatic ledger adjustments.
11. **Valuation Engine**: Dynamically calculates Cost of Goods Sold (COGS) and Asset Valuation under Average Cost (AVCO) or FIFO models.
12. **Reorder Engine**: Monitors stock levels against dynamic safety margins and triggers procurement recommendations.
13. **Low Stock Engine**: Evaluates live balances against trigger points, sending instant alerts and dispatching automation workflows.

---

### 1.2 Separation of Concerns & Boundary Mapping

The Inventory Engine is completely decoupled from adjacent domains, communicating strictly via clean interfaces and events:

* **Product Information (Catalog Engine)**: The Inventory Engine stores **only** Catalog Product UUID, Variant UUID, and SKU. It knows nothing of product descriptions, brands, or categories. It queries the Catalog Engine for master validations and updates its counts.
* **Pricing & Invoicing (Pricing Engine)**: Catalog or selling prices do not live here. The Inventory Engine only houses **Cost Price** used for financial evaluation (Asset Valuation / COGS).
* **Order & POS Fulfillment (Orders Engine / POS)**: When an order is placed, the Orders Engine requests a **Reservation ID** via the Inventory SDK. Upon payment confirmation, the Orders Engine triggers **Dispatch**, transforming the Reservation into an immutable Stock Ledger "Sales Dispatch" entry.

---

## 2. Folder Structure

The structural layout strictly adheres to Clean Architecture folders, keeping domain operations clean and mockable:

```
lajo-inventory-engine/
├── src/
│   ├── domain/                         # Pure Business Rules (Zero framework dependencies)
│   │   ├── aggregates/                 # Core domain aggregates (InventoryAggregate)
│   │   ├── entities/                   # Domain entities (Warehouse, StockLedgerEntry, Reservation)
│   │   ├── value-objects/              # Immutable value objects (BatchDetails, SerialDetails, StockQuantity)
│   │   ├── exceptions/                 # Core exceptions (OutofStockException, ReservationExpiredException)
│   │   ├── events/                     # Typed Domain Events (StockReceivedEvent, LowStockTriggeredEvent)
│   │   └── repositories/               # Repository interfaces (Contracts for data persistence layers)
│   │
│   ├── application/                    # Use Cases, DTOS, and Workflows Orchestration
│   │   ├── use-cases/                  # Handler classes (ReserveStock, AdjustStock, InitiateTransfer)
│   │   ├── dtos/                       # Versioned input/output transfer objects
│   │   ├── services/                   # Application level business orchestrations
│   │   └── sdk/                        # Inventory SDK (Facade exposed to Orders, POS, and CRM)
│   │       ├── contracts/              # Explicit contracts for Reservation and Allocation
│   │       └── inventory-sdk.ts        # Primary programmatic access portal
│   │
│   ├── infrastructure/                 # Databases, queues, caches, and adapters
│   │   ├── persistence/                # PostgreSQL schematics configured in Drizzle
│   │   │   └── drizzle/
│   │   │       ├── schema.ts           # PostgreSQL relational tables
│   │   │       └── migrations/         # Migration scripts
│   │   ├── repositories/               # Concrete repositories implementations
│   │   ├── cache/                      # Redis-based reservation and real-time stock caches
│   │   └── worker/                     # Expiry timeout daemon listening to reservation TTLs
│   │
│   └── presentation/                   # API entryways
│       ├── controllers/                # REST Controllers (v1) for Stock levels, Transfers, and Adjustments
│       ├── middlewares/                # Tenant, Warehouse, and Branch isolation locks
│       └── serializers/                # JSON payload output formats
```

---

## 3. PostgreSQL Schema

The database design is optimized for **PostgreSQL** to maintain strict ACID transactional guarantees, multi-tenant isolation, immutable auditing, and high-concurrency reservation performance.

```sql
-- -----------------------------------------------------
-- DATABASE SCHEMA: LAJO STORE OS INVENTORY ENGINE
-- -----------------------------------------------------

-- Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. WAREHOUSES TABLE
CREATE TABLE warehouses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    code VARCHAR(100) NOT NULL, -- e.g., 'WH-MUMBAI-MAIN'
    name VARCHAR(255) NOT NULL,
    manager_name VARCHAR(255),
    manager_email VARCHAR(255),
    type VARCHAR(100) NOT NULL DEFAULT 'fulfillment_center', -- distribution_hub, retail_outlet, supplier_warehouse
    status VARCHAR(50) NOT NULL DEFAULT 'active', -- active, inactive
    capacity_volume_m3 DECIMAL(12, 2), -- Capacity constraints
    address_street TEXT,
    address_city VARCHAR(100),
    address_state VARCHAR(100),
    address_country VARCHAR(100),
    address_pincode VARCHAR(20),
    custom_metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    CONSTRAINT uq_tenant_warehouse_code UNIQUE (tenant_id, code)
);
CREATE INDEX idx_warehouses_tenant ON warehouses(tenant_id);
CREATE INDEX idx_warehouses_lookup ON warehouses(tenant_id, code) WHERE deleted_at IS NULL;

-- 2. INVENTORY ITEMS TABLE (The central dynamic levels catalog reference)
CREATE TABLE inventory_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    product_id UUID NOT NULL, -- References Catalog Product (decoupled UUID check)
    variant_id UUID,          -- References Catalog Product Variant
    sku VARCHAR(100) NOT NULL, -- Cached SKU index for high speed queries
    warehouse_id UUID REFERENCES warehouses(id) ON DELETE RESTRICT,
    branch_id UUID, -- Optional Branch isolation identifier (decoupled from Core branches)
    
    -- Level Quantities (Derived dynamically by aggregating stock ledger but cached for fast reads)
    qty_on_hand DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,   -- Cumulative balance (Available + Reserved + Damaged)
    qty_available DECIMAL(15, 4) NOT NULL DEFAULT 0.0000, -- Available for new reservations/orders
    qty_reserved DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,  -- Locked by active order checkouts
    qty_damaged DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,   -- Quarantined for destruction or claim
    qty_in_transit DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,-- Shipped from another facility, not yet received
    
    -- Dynamic thresholds configuration
    reorder_level DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    safety_stock DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    
    status VARCHAR(50) NOT NULL DEFAULT 'in_stock', -- in_stock, out_of_stock, low_stock, deactivated
    version INT NOT NULL DEFAULT 1, -- Optimistic locking validator
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    CONSTRAINT uq_tenant_item_warehouse UNIQUE (tenant_id, product_id, variant_id, warehouse_id, branch_id)
);
CREATE INDEX idx_inv_item_tenant ON inventory_items(tenant_id);
CREATE INDEX idx_inv_item_sku ON inventory_items(sku);
CREATE INDEX idx_inv_item_lookup ON inventory_items(tenant_id, product_id, variant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_inv_item_warehouse ON inventory_items(warehouse_id);

-- 3. STOCK LEDGER TABLE (IMMUTABLE Double-Entry Transaction Book)
CREATE TABLE stock_ledger (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    inventory_item_id UUID NOT NULL REFERENCES inventory_items(id) ON DELETE RESTRICT,
    
    -- Movement details
    warehouse_id UUID NOT NULL REFERENCES warehouses(id) ON DELETE RESTRICT,
    branch_id UUID,
    transaction_type VARCHAR(100) NOT NULL, -- purchase_receive, sales_dispatch, stock_transfer, stock_adjustment, stock_return, quarantine
    quantity_offset DECIMAL(15, 4) NOT NULL, -- Positive for intake, negative for deduction
    unit_cost DECIMAL(15, 4) NOT NULL DEFAULT 0.0000, -- Cost value for accurate COGS/AVCO calculations
    
    -- Reference structures
    reference_module VARCHAR(100) NOT NULL, -- orders, purchases, transfer_engine, adjust_engine
    reference_id VARCHAR(255) NOT NULL, -- UUID or external invoice key of target action
    
    initiator_id VARCHAR(255) NOT NULL, -- Staff or API integration credentials
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
-- Ledger indices (Strictly read-only, never update or delete)
CREATE INDEX idx_ledger_item ON stock_ledger(inventory_item_id);
CREATE INDEX idx_ledger_tenant ON stock_ledger(tenant_id);
CREATE INDEX idx_ledger_audit ON stock_ledger(reference_module, reference_id);

-- 4. STOCK RESERVATIONS TABLE (Real-time Checkout and B2B quote locks)
CREATE TABLE stock_reservations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    inventory_item_id UUID NOT NULL REFERENCES inventory_items(id) ON DELETE RESTRICT,
    quantity DECIMAL(15, 4) NOT NULL,
    reservation_type VARCHAR(100) NOT NULL DEFAULT 'cart', -- cart, order, b2b_quote, pos_lock
    reference_module VARCHAR(100) NOT NULL, -- orders, pos, quotation
    reference_id VARCHAR(255) NOT NULL,
    
    status VARCHAR(50) NOT NULL DEFAULT 'pending', -- pending, completed, expired, released
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL, -- Expiry Timeout TTL
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_reservations_lookup ON stock_reservations(tenant_id, status, expires_at);
CREATE INDEX idx_reservations_item ON stock_reservations(inventory_item_id);

-- 5. STOCK TRANSFERS TABLE
CREATE TABLE stock_transfers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    transfer_number VARCHAR(100) UNIQUE NOT NULL, -- e.g. 'ST-20260716-0001'
    from_warehouse_id UUID NOT NULL REFERENCES warehouses(id) ON DELETE RESTRICT,
    to_warehouse_id UUID REFERENCES warehouses(id) ON DELETE RESTRICT,
    to_branch_id UUID, -- Optional transfer destination
    
    status VARCHAR(50) NOT NULL DEFAULT 'draft', -- draft, pending_approval, approved, in_transit, completed, cancelled
    tracking_code VARCHAR(100),
    carrier_name VARCHAR(100),
    estimated_arrival TIMESTAMP WITH TIME ZONE,
    
    initiator_id VARCHAR(255) NOT NULL,
    approver_id VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_transfers_tenant ON stock_transfers(tenant_id);
CREATE INDEX idx_transfers_status ON stock_transfers(status);

-- 6. STOCK TRANSFER ITEMS TABLE
CREATE TABLE stock_transfer_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    transfer_id UUID NOT NULL REFERENCES stock_transfers(id) ON DELETE CASCADE,
    product_id UUID NOT NULL,
    variant_id UUID,
    sku VARCHAR(100) NOT NULL,
    qty_requested DECIMAL(15, 4) NOT NULL,
    qty_shipped DECIMAL(15, 4) DEFAULT 0.0000,
    qty_received DECIMAL(15, 4) DEFAULT 0.0000,
    unit_cost DECIMAL(15, 4) NOT NULL DEFAULT 0.0000
);

-- 7. STOCK ADJUSTMENTS (Shrinkage, founds, corrections, damages)
CREATE TABLE stock_adjustments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    adjustment_number VARCHAR(100) UNIQUE NOT NULL, -- e.g. 'ADJ-20260716-9912'
    warehouse_id UUID NOT NULL REFERENCES warehouses(id) ON DELETE RESTRICT,
    branch_id UUID,
    
    status VARCHAR(50) NOT NULL DEFAULT 'pending_approval', -- pending_approval, approved, rejected
    reason_code VARCHAR(100) NOT NULL, -- damage, physical_variance, theft, found, correction
    initiator_id VARCHAR(255) NOT NULL,
    approver_id VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. STOCK ADJUSTMENT ITEMS
CREATE TABLE stock_adjustment_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    adjustment_id UUID NOT NULL REFERENCES stock_adjustments(id) ON DELETE CASCADE,
    inventory_item_id UUID NOT NULL REFERENCES inventory_items(id) ON DELETE RESTRICT,
    qty_offset DECIMAL(15, 4) NOT NULL, -- Positive or negative offset
    unit_cost DECIMAL(15, 4) NOT NULL DEFAULT 0.0000
);

-- 9. PHYSICAL COUNTS (Cycle count reconciliations)
CREATE TABLE physical_counts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    warehouse_id UUID NOT NULL REFERENCES warehouses(id) ON DELETE RESTRICT,
    status VARCHAR(50) NOT NULL DEFAULT 'in_progress', -- in_progress, completed, reconciled
    started_by VARCHAR(255) NOT NULL,
    completed_by VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. PHYSICAL COUNT ITEMS
CREATE TABLE physical_count_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    physical_count_id UUID NOT NULL REFERENCES physical_counts(id) ON DELETE CASCADE,
    inventory_item_id UUID NOT NULL REFERENCES inventory_items(id) ON DELETE RESTRICT,
    system_qty DECIMAL(15, 4) NOT NULL, -- Snapshot qty at count start
    counted_qty DECIMAL(15, 4) NOT NULL, -- Physical inputs
    variance DECIMAL(15, 4) NOT NULL, -- counted - system
    is_reconciled BOOLEAN NOT NULL DEFAULT FALSE
);
```

---

## 4. Entity Relationship Diagram (ERD)

```
        ┌────────────────────────────────────────────────────────┐
        │                       TENANTS                          │
        └──────────────────────────┬─────────────────────────────┘
                                   │
                                   ├───────────────────────────────┐
                                   │ 1                             │ 1
                                   │                               │
                                   │ *                             │ *
                    ┌──────────────┴──────────────┐     ┌──────────┴──────────┐
                    │         WAREHOUSES          │     │   STOCK_TRANSFERS   │
                    └──────────────┬──────────────┘     └──────────┬──────────┘
                                   │                               │ 1
                                   │ 1                             │
                                   │                               │ *
                                   │ *                  ┌──────────┴──────────┐
                    ┌──────────────┴──────────────┐     │ STOCK_TRANSFER_ITEMS│
                    │       INVENTORY_ITEMS       │     └─────────────────────┘
                    └──────────────┬──────────────┘
                                   │
         ┌─────────────────────────┼─────────────────────────┐
         │ 1                       │ 1                       │ 1
         │                         │                         │
         │ *                       │ *                       │ *
┌────────┴─────────┐      ┌────────┴─────────┐      ┌────────┴─────────┐
│   STOCK_LEDGER   │      │STOCK_RESERVATIONS│      │  PHYSICAL_COUNT_ │
└──────────────────┘      └──────────────────┘      │      ITEMS       │
                                                    └──────────────────┘
```

---

## 5. API Contracts

Versioned, transactional endpoints mapping key operational processes.

### 5.1 GET `/api/v1/inventory/items` (Faceted stock levels with warehouse and branch indicators)

#### Query Parameters:
* `page`: `number` (Default: `1`)
* `limit`: `number` (Default: `20`, Max: `100`)
* `sku`: `string` (Matches exact or partial search)
* `warehouseId`: `string` (Filter by Warehouse UUID)
* `branchId`: `string` (Filter by Branch UUID)
* `status`: `string` (`in_stock` | `out_of_stock` | `low_stock`)

#### Success Response (`200 OK`):
```json
{
  "success": true,
  "data": {
    "inventoryItems": [
      {
        "id": "a119adab-1290-4109-bcdd-f918029abff6",
        "productId": "8a8f23bf-f311-477d-8951-bdf0cdbcde81",
        "variantId": "c42b232e-11ab-412f-9811-2e11acbd8910",
        "sku": "LAJO-RUN-PRO-RED-08",
        "warehouse": {
          "id": "e331b99a-992a-412e-bc88-d123ab0987f1",
          "code": "WH-MUMBAI-MAIN",
          "name": "Mumbai Master Logistics Hub"
        },
        "qtyOnHand": 120.0000,
        "qtyAvailable": 95.0000,
        "qtyReserved": 25.0000,
        "qtyDamaged": 0.0000,
        "qtyInTransit": 10.0000,
        "reorderLevel": 15.0000,
        "safetyStock": 5.0000,
        "status": "in_stock",
        "updatedAt": "2026-07-16T00:10:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 8,
      "totalRecords": 154,
      "limit": 20
    }
  }
}
```

---

### 5.2 POST `/api/v1/inventory/reservations` (Establish real-time stock lock)

Used during cart checkout initialization or B2B deal drafts.

#### Request Payload:
```json
{
  "productId": "8a8f23bf-f311-477d-8951-bdf0cdbcde81",
  "variantId": "c42b232e-11ab-412f-9811-2e11acbd8910",
  "warehouseId": "e331b99a-992a-412e-bc88-d123ab0987f1",
  "quantity": 2.0000,
  "reservationType": "cart",
  "referenceModule": "orders",
  "referenceId": "ord_draft_871ad798fhD",
  "ttlSeconds": 900 // Cart auto-release time: 15 minutes
}
```

#### Success Response (`201 Created`):
```json
{
  "success": true,
  "data": {
    "reservationId": "f98fa6a8-4290-4444-a1b9-3829adabff66",
    "sku": "LAJO-RUN-PRO-RED-08",
    "quantityReserved": 2.0000,
    "expiresAt": "2026-07-16T00:33:47.000Z"
  }
}
```

---

### 5.3 POST `/api/v1/inventory/transfers` (Initiate Warehouse-to-Branch/Warehouse Transfer)

#### Request Payload:
```json
{
  "fromWarehouseId": "e331b99a-992a-412e-bc88-d123ab0987f1",
  "toWarehouseId": "c229e00b-119c-44cd-99ef-8712acde3456",
  "carrierName": "Lajo Express Logistics",
  "notes": "Weekly storefront stock replenishment",
  "items": [
    {
      "productId": "8a8f23bf-f311-477d-8951-bdf0cdbcde81",
      "variantId": "c42b232e-11ab-412f-9811-2e11acbd8910",
      "sku": "LAJO-RUN-PRO-RED-08",
      "quantity": 10.0000,
      "unitCost": 4200.0000
    }
  ]
}
```

#### Success Response (`201 Created`):
```json
{
  "success": true,
  "data": {
    "transferId": "d339b1a1-cf11-471f-b88e-d992adbe817c",
    "transferNumber": "ST-20260716-0001",
    "status": "pending_approval",
    "totalItemsCount": 1
  }
}
```

---

## 6. Service Layer Design

TypeScript definitions for internal use cases mapping adjustments, reservations, and ledger audit operations.

```typescript
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Warehouse, InventoryItem, StockLedgerEntry, StockReservation } from "../../types/store";

export interface ReserveStockDTO {
  productId: string;
  variantId?: string;
  warehouseId: string;
  branchId?: string;
  quantity: number;
  reservationType: "cart" | "order" | "b2b_quote" | "pos_lock";
  referenceModule: "orders" | "pos" | "quotation";
  referenceId: string;
  ttlSeconds: number;
}

export interface AdjustStockDTO {
  warehouseId: string;
  branchId?: string;
  reasonCode: "damage" | "physical_variance" | "theft" | "found" | "correction";
  initiatorId: string;
  notes: string;
  items: Array<{
    inventoryItemId: string;
    qtyOffset: number; // e.g. -5.00 for scrap, +10.00 for found reconciliation
    unitCost: number;
  }>;
}

export interface InitiateTransferDTO {
  fromWarehouseId: string;
  toWarehouseId?: string;
  toBranchId?: string;
  carrierName?: string;
  notes?: string;
  initiatorId: string;
  items: Array<{
    productId: string;
    variantId?: string;
    sku: string;
    quantity: number;
    unitCost: number;
  }>;
}

/**
 * Service Layer Interfaces for core inventory execution
 */
export interface IReservationService {
  reserveStock(tenantId: string, dto: ReserveStockDTO): Promise<StockReservation>;
  releaseReservation(tenantId: string, reservationId: string): Promise<boolean>;
  commitReservation(tenantId: string, reservationId: string, transactionReferenceId: string): Promise<boolean>;
  cleanupExpiredReservations(): Promise<number>; // Triggered by scheduled cron-daemons
}

export interface IStockAdjustmentService {
  requestAdjustment(tenantId: string, dto: AdjustStockDTO): Promise<string>;
  approveAdjustment(tenantId: string, adjustmentId: string, approverId: string): Promise<boolean>;
  rejectAdjustment(tenantId: string, adjustmentId: string, approverId: string, reason: string): Promise<boolean>;
}

export interface IStockTransferService {
  initiateTransfer(tenantId: string, dto: InitiateTransferDTO): Promise<string>;
  approveTransfer(tenantId: string, transferId: string, approverId: string): Promise<boolean>;
  dispatchTransfer(tenantId: string, transferId: string, trackingCode: string): Promise<boolean>;
  receiveTransfer(tenantId: string, transferId: string, receivedBy: string, discrepancies?: any): Promise<boolean>;
}
```

---

## 7. Repository Interfaces

To ensure clean decoupling, repositories map access schemas without direct dependencies to external databases.

```typescript
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { InventoryItem, StockLedgerEntry, StockReservation } from "../entities";

export interface IInventoryRepository {
  findById(id: string): Promise<InventoryItem | null>;
  findBySkuAndWarehouse(tenantId: string, sku: string, warehouseId: string, branchId?: string): Promise<InventoryItem | null>;
  findItemWithLock(tenantId: string, itemId: string): Promise<InventoryItem | null>; // Optimistic/Pessimistic Row Locking
  save(item: InventoryItem): Promise<void>;
  updateQuantities(
    itemId: string,
    offsets: {
      qtyOnHand?: number;
      qtyAvailable?: number;
      qtyReserved?: number;
      qtyDamaged?: number;
      qtyInTransit?: number;
    },
    expectedVersion: number
  ): Promise<boolean>; // Resolves concurrency issues via Optimistic Versioning check
}

export interface IStockLedgerRepository {
  saveLedgerEntry(entry: StockLedgerEntry): Promise<void>;
  queryLedgerHistory(tenantId: string, filters: any, page: number, limit: number): Promise<StockLedgerEntry[]>;
  getCostSnapshotOfItem(inventoryItemId: string): Promise<number>; // Extracts unit values for AVCO evaluations
}

export interface IReservationRepository {
  findById(id: string): Promise<StockReservation | null>;
  save(reservation: StockReservation): Promise<void>;
  updateStatus(id: string, status: "pending" | "completed" | "expired" | "released"): Promise<boolean>;
  findExpiredReservations(now: Date): Promise<StockReservation[]>;
}
```

---

## 8. Domain Events

Asynchronous domain signals dispatched instantly following transactional ledger updates.

```typescript
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface IInventoryDomainEvent {
  eventId: string;
  eventName: string;
  occurredOn: Date;
  tenantId: string;
}

export interface InventoryCreatedEvent extends IInventoryDomainEvent {
  eventName: "InventoryCreated";
  inventoryItemId: string;
  sku: string;
  warehouseId: string;
}

export interface StockReceivedEvent extends IInventoryDomainEvent {
  eventName: "StockReceived";
  inventoryItemId: string;
  sku: string;
  quantityReceived: number;
  unitCost: number;
  referenceId: string; // Purchase Order reference ID
}

export interface StockReservedEvent extends IInventoryDomainEvent {
  eventName: "StockReserved";
  reservationId: string;
  inventoryItemId: string;
  quantity: number;
  referenceId: string; // Order reference ID
}

export interface StockReleasedEvent extends IInventoryDomainEvent {
  eventName: "StockReleased";
  reservationId: string;
  inventoryItemId: string;
  quantityReleased: number;
  reason: "expired" | "cancelled";
}

export interface StockTransferredEvent extends IInventoryDomainEvent {
  eventName: "StockTransferred";
  transferId: string;
  fromWarehouseId: string;
  toWarehouseId?: string;
  toBranchId?: string;
  itemsCount: number;
}

export interface StockAdjustedEvent extends IInventoryDomainEvent {
  eventName: "StockAdjusted";
  adjustmentId: string;
  warehouseId: string;
  reasonCode: string;
  affectedItemsCount: number;
}

export interface LowStockTriggeredEvent extends IInventoryDomainEvent {
  eventName: "LowStockTriggered";
  inventoryItemId: string;
  sku: string;
  qtyAvailable: number;
  threshold: number;
}
```

---

## 9. Inventory SDK Design

The programmatic entryway used by outside modules (Orders Engine, Purchases, POS, and CRM) to query levels and hold reservations without touching the internal database.

```typescript
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SDKAvailabilityRequest {
  productId: string;
  variantId?: string;
  warehouseIds?: string[]; // Query specific stock coordinates or default to active geographic hubs
}

export interface SDKAvailabilityResponse {
  sku: string;
  qtyTotalAvailable: number;
  warehouseLevels: Array<{
    warehouseId: string;
    code: string;
    qtyAvailable: number;
    qtyInTransit: number;
  }>;
}

export interface SDKReservationRequest {
  productId: string;
  variantId?: string;
  quantity: number;
  referenceModule: "orders" | "pos" | "quotation";
  referenceId: string;
}

export interface ILajoInventorySDK {
  /**
   * Safe non-blocking query checking global product availability matrix
   */
  checkAvailability(tenantId: string, req: SDKAvailabilityRequest): Promise<SDKAvailabilityResponse>;

  /**
   * Acquire a checkout slot reservation, isolating allocations immediately
   */
  acquireReservation(tenantId: string, req: SDKReservationRequest): Promise<{ reservationId: string; success: boolean }>;

  /**
   * Releases acquired reservations immediately when cart checkout exits or drops
   */
  releaseReservation(tenantId: string, reservationId: string): Promise<boolean>;

  /**
   * Direct dispatch commit. Translates reservation status into flat Ledger Deductions
   */
  commitDispatch(tenantId: string, reservationId: string, shipmentTrackingCode: string): Promise<boolean>;
}
```

---

## 10. Validation Rules

1. **Negative Available Levels Guard**: System calculations must strictly verify:
   * `qty_available = qty_on_hand - qty_reserved - qty_damaged`.
   * Under no scenario can `qty_available` drop below `0.0000` (zero) on a commit. Any transaction driving availability to a negative value must throw an `OutOfStockException` and block execution.
2. **Optimistic Version Lock (Atomic Concurrency Checks)**: To prevent race conditions during rapid POS checkout clicks:
   * Updates to any `inventory_items` record must include the expected `version` value in the SQL where filter:
     `UPDATE inventory_items SET qty_available = qty_available - :offset, version = version + 1 WHERE id = :id AND version = :expectedVersion`.
   * If updated rows counts return `0`, the system re-reads current stock level values and retries (up to 3 times) before throwing a `ConcurrencyConflictException`.
3. **Immutable Ledger Rules**: No `DELETE` or `UPDATE` operations are registered on the `stock_ledger` table. To correct a variance, an offset correction record must be saved in the ledger.
4. **Circularity Block on Transfers**: Transfers cannot target the same warehouse/branch source node (i.e. `fromWarehouseId != toWarehouseId` and `fromWarehouseId != toBranchWarehouseId`).

---

## 11. Permission Matrix

Role-Based Access Control configurations protecting warehouse ledgers.

| Operation / Action | Store Super Admin | Warehouse Mgr | Branch POS Staff | CRM Staff | External API System |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Verify Stock Levels** | ✅ Yes | ✅ Yes | ⚠️ Branch Scope Only | ✅ Yes | ✅ Yes (SDK Interface) |
| **Reserve Stock Cart** | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Yes |
| **Direct Receipt PO (Receive)**|✅ Yes | ✅ Yes | ❌ No | ❌ No | ⚠️ Authorized APIs |
| **Initiate Stock Transfer** | ✅ Yes | ✅ Yes | ⚠️ Branch to Branch | ❌ No | ❌ No |
| **Approve Adjustment Variance**| ✅ Yes | ❌ No (Read-Only) | ❌ No | ❌ No | ❌ No |
| **Cycle Count Reconciliation** | ✅ Yes | ✅ Yes | ❌ No | ❌ No | ❌ No |
| **Purge/Soft Delete WH** | ✅ Yes | ❌ No | ❌ No | ❌ No | ❌ No |

---

## 12. Future Plugin Strategy

1. **Batch & Lot Expiry (FEFO Rule Registrations)**: Custom plug-ins (e.g. "Pharmaceutical Expiry Manager" or "Fresh Foods Tracker") can hook into the Allocation Engine. They register an alternate sorting filter evaluating batch manufacturing parameters:
   ```typescript
   interface IAllocationFilter {
     sortAllocations(items: Array<any>): Array<any>;
   }
   ```
2. **Dynamic Serial Number Activation Hooks**: Custom tracking handlers register triggers capturing individual serial string updates upon transaction checkpoints (e.g. registering "IMEI Activations" when a "Sales Dispatch Ledger" entry occurs for mobile phones).
3. **Advanced Valuation Plugins**: Allows third-party accounting modules to hook into the stock ledger streams to generate custom financial reports (e.g., LIFO, Last In First Out schedules, Tax-exempt write-offs) without modification to the Core DB tables.
