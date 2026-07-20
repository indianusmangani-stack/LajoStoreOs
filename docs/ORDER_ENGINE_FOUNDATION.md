# Lajo Store OS — Order Engine Foundation
## Enterprise Architecture & Technical Specification (Phase 13)

This architectural specification defines the **Order Engine Foundation** for Lajo Store OS. The Order Engine is the authoritative state coordinator, centralizing and orchestrating the complete lifecycle of customer purchases, quotes, invoices, holds, refunds, and replacements.

Following clean architecture and domain-driven isolation rules, the Order Engine **never directly calculates prices, deducts stock balances, or executes payment transits**. It serves as an asynchronous master conductor, routing operations through adjacent domain-specific platforms (Pricing, Tax, Inventory, Payments, Deliveries) using well-defined SDKs, APIs, and Transactional Outbox domain events.

---

## 1. Order Domain Architecture

The Order Engine is designed around **Domain-Driven Design (DDD)** and a **Hexagonal (Ports & Adapters)** model. All core business invariants (e.g., state transition workflows, hold checks, order splits) reside within the domain kernel, safe from database-specific drivers or framework dependencies.

### 1.1 Core Domain Engine Modules

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                             LAJO ORDER ENGINE CORE                               │
├─────────────────────────┬───────────────────────────┬────────────────────────────┤
│ 🛒 Cart Adapter         │ 📄 Quote Engine           │ 🔀 Quote-to-Order Pipeline │
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ ⚙️ Lifecycle Orchestrator│ 🔒 Order Validation Guard  │ 🗺️ Fulfillment Planner      │
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ 🚢 Shipment Planner     │ 🔄 RMA Return Foundation  │ 🔄 Exchange Foundation     │
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ ❌ Cancellation Engine  │ ✂️ Order Splitting Service │ 🔗 Order Merging Service   │
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ 🛑 Hold & Fraud Control │ 🏢 B2B Approval Engine    │ 🧾 Invoice Hook Adapter    │
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ 🔌 Order SDK & APIs     │ 🔔 Order Event Engine     │ 📝 Transaction Audit Log   │
└─────────────────────────┴───────────────────────────┴────────────────────────────┘
```

1. **Cart Integration Adapter**: Manages session state hydration, abandoned cart capture, guest/member carts sync, and cart recovery triggers.
2. **Quote Engine**: Governs draft quote iterations, customer-led price negotiation pipelines, validations, expiration intervals, and revision histories.
3. **Quote-to-Order Engine**: Orchestrates the atomic conversion of finalized quotes into confirmed orders, validating terms and releasing quote price locks.
4. **Order Lifecycle Engine**: The core state coordinator executing standard or customized order transitions, utilizing the Lajo Workflow Engine to process state progressions.
5. **Order Validation Engine**: Consolidates sanity audits (validating SKUs against Catalog, stock reservations via Inventory SDK, price totals via Pricing SDK, tax lines via Tax SDK, and customer profiles).
6. **Order Fulfillment Planner**: Decides dispatch routing from single or multiple facilities, resolving splits or identifying potential backorder configurations.
7. **Shipment Planning Engine**: Pairs physical items to carrier boundaries, shipping labels, dynamic tracking codes, and status listeners.
8. **Return Authorization (RMA) Foundation**: Tracks customer returns, processing incoming parcels, quality checkpoints, and issuing refunds or credit notes.
9. **Exchange Foundation**: Initiates substitution orders, balancing payment differences, shipping replacements, and locking reservation slots.
10. **Cancellation Engine**: Automates the rollback of paid, unpaid, or pending orders, coordinating immediate stock releases and payments refunds.
11. **Order Split Engine**: Separates single multi-item orders into sub-orders based on inventory warehouse locations, merchant boundaries, or delivery deadlines.
12. **Order Merge Engine**: Consolidates separate shipments heading to the same address within matching time-windows to reduce carbon footprints and shipping expenses.
13. **Order Hold Engine**: Places holds on order lines (e.g. Fraud Review, Payment Verification, Geolocation discrepancy, Tax Verification) to suspend execution.
14. **B2B Approval Engine**: Orchestrates complex company hierarchies, cost center checks, credit term boundaries, and purchasing limit rules.
15. **Invoice Hook Adapter**: Synchronizes tax invoices, receipt notes, and ledger outputs for accounting engines.

---

### 1.2 Separation of Concerns & Integration Boundaries

The Order Engine communicates with neighboring modules strictly through declared SDK contracts:

```
                  ┌───────────────────────┐
                  │    CATALOG ENGINE     │
                  └───────────▲───────────┘
                              │ Validate SKUs
                              │
  ┌───────────────────────┐   │   ┌───────────────────────┐
  │     PRICING SDK       ◄───┼───►     INVENTORY SDK     │
  │  (Fetch dynamic price)│   │   │(Reserve & release qty)│
  └───────────────────────┘   │   └───────────────────────┘
                              │
                  ┌───────────┴───────────┐
                  │     ORDER ENGINE      │
                  └───────────┬───────────┘
                              │
  ┌───────────────────────┐   │   ┌───────────────────────┐
  │     WORKFLOW SDK      ◄───┼───►   NOTIFICATION SDK    │
  │ (Progress transitions)│   │   │  (Send order alerts)  │
  └───────────────────────┘   │   └───────────────────────┘
                              │
                  ┌───────────▼───────────┐
                  │    AUDIT & LEDGER     │
                  └───────────────────────┘
```

---

## 2. Folder Structure

The layout is designed according to clean architecture, isolating domain rule objects from persistence drivers and representation models:

```
lajo-order-engine/
├── src/
│   ├── domain/                         # Pure Domain logic (No framework dependencies)
│   │   ├── aggregates/                 # Core aggregate roots (OrderAggregate, QuoteAggregate)
│   │   ├── entities/                   # Domain entities (OrderItem, OrderHold, ShipmentPackage, ReturnNote)
│   │   ├── value-objects/              # Immutable value objects (Address, PricingSnapshot, TaxSnapshot)
│   │   ├── exceptions/                 # Custom domain exceptions (InvalidWorkflowTransitionException)
│   │   ├── events/                     # System-wide events (OrderConfirmedEvent, OrderHoldPlacedEvent)
│   │   └── repositories/               # Repository interfaces (Contracts for persistence layers)
│   │
│   ├── application/                    # Application use cases and interfaces
│   │   ├── use-cases/                  # Commands & Queries (SubmitOrder, PlaceHold, ProcessReturn)
│   │   ├── dtos/                       # Versioned input/output transfer objects
│   │   ├── services/                   # Internal orchestrators (FulfillmentPlanningService, SplitService)
│   │   └── sdk/                        # Order SDK (Facade exposed to frontends and POS)
│   │       ├── contracts/              # Explicit interfaces for integrations
│   │       └── order-sdk.ts            # Primary programmatic gateway
│   │
│   ├── infrastructure/                 # External technologies integration
│   │   ├── persistence/                # PostgreSQL schematics configured in Drizzle
│   │   │   └── drizzle/
│   │   │       ├── schema.ts           # PostgreSQL relational tables
│   │   │       └── migrations/         # Migration scripts
│   │   ├── repositories/               # Concrete repositories implementations
│   │   ├── adapters/                   # Clients wrapping Pricing SDK, Inventory SDK, and Payments
│   │   └── workers/                    # Event listeners processing outbox streams
│   │
│   └── presentation/                   # Public interfaces
│       ├── controllers/                # REST Controllers (v1) for Orders, Quotes, and RMA
│       ├── middlewares/                # Tenant verification, branch-locks, RBAC validation
│       └── serializers/                # Response structure formatters
```

---

## 3. PostgreSQL Schema

Designed to meet multi-tenant constraints, handle high-throughput checkouts, and maintain immutable audit histories.

```sql
-- -----------------------------------------------------
-- DATABASE SCHEMA: LAJO STORE OS ORDER ENGINE
-- -----------------------------------------------------

-- Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. ORDERS MASTER TABLE
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    order_number VARCHAR(100) UNIQUE NOT NULL, -- e.g. 'ORD-20260716-1023'
    
    -- Customer & Account References
    customer_id VARCHAR(255) NOT NULL, -- Decoupled Customer ID
    customer_email VARCHAR(255) NOT NULL,
    business_account_id UUID, -- Optional B2B corporate account reference
    cost_center_code VARCHAR(100), -- Optional B2B accounting cost marker
    
    -- Metadata
    order_type VARCHAR(100) NOT NULL DEFAULT 'B2C', -- B2C, B2B, POS, Marketplace, Internal, Sample
    order_channel VARCHAR(100) NOT NULL DEFAULT 'web', -- web, mobile_app, pos_register, b2b_portal, whatsapp
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    exchange_rate DECIMAL(15, 6) NOT NULL DEFAULT 1.000000,
    
    -- Addresses (Embedded values to prevent historical drift if customer updates profile)
    shipping_address_street TEXT NOT NULL,
    shipping_address_city VARCHAR(100) NOT NULL,
    shipping_address_state VARCHAR(100) NOT NULL,
    shipping_address_country VARCHAR(100) NOT NULL,
    shipping_address_pincode VARCHAR(20) NOT NULL,
    shipping_address_phone VARCHAR(50),
    
    billing_address_street TEXT NOT NULL,
    billing_address_city VARCHAR(100) NOT NULL,
    billing_address_state VARCHAR(100) NOT NULL,
    billing_address_country VARCHAR(100) NOT NULL,
    billing_address_pincode VARCHAR(20) NOT NULL,
    
    -- Pricing and Financial Summary
    subtotal DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    total_discount DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    total_tax DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    shipping_charge DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    grand_total DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    
    -- Workflow Statuses
    status VARCHAR(50) NOT NULL DEFAULT 'draft', -- draft, pending, confirmed, processing, ready_to_ship, completed, cancelled, returned
    approval_status VARCHAR(50) NOT NULL DEFAULT 'not_required', -- not_required, pending_approval, approved, rejected
    workflow_instance_id VARCHAR(255), -- Reference to the Lajo automation workflow orchestration instance
    
    version INT NOT NULL DEFAULT 1, -- Optimistic concurrency lock
    custom_metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);
CREATE INDEX idx_orders_tenant_lookup ON orders(tenant_id, order_number) WHERE deleted_at IS NULL;
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);

-- 2. ORDER ITEMS TABLE
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    
    -- Catalog references
    product_id UUID NOT NULL,
    variant_id UUID,
    sku VARCHAR(100) NOT NULL,
    name VARCHAR(255) NOT NULL, -- Cached snapshot name to prevent historical name drift
    
    -- External SDK validation snapshots (For absolute tracking of historical parameters)
    inventory_reservation_id UUID, -- Reference to acquired lock in Inventory Engine
    pricing_snapshot_id VARCHAR(255), -- ID of Pricing Engine rule applied
    tax_snapshot_id VARCHAR(255), -- ID of Tax Engine ledger applied
    
    -- Quantities & Tracking
    qty_ordered DECIMAL(15, 4) NOT NULL,
    qty_cancelled DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    qty_shipped DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    qty_returned DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    
    -- Unit financials
    unit_price_base DECIMAL(15, 4) NOT NULL, -- Price before tax/discounts
    unit_discount DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    unit_tax DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    total_item_grand DECIMAL(15, 4) NOT NULL,
    
    fulfillment_status VARCHAR(50) NOT NULL DEFAULT 'unfulfilled', -- unfulfilled, picking, packed, shipped, delivered, returned
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_order_items_sku ON order_items(sku);

-- 3. QUOTATIONS (Sales Quotes & B2B RFQs Negotiations)
CREATE TABLE quotations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    quote_number VARCHAR(100) UNIQUE NOT NULL, -- e.g. 'QT-20260716-1144'
    customer_id VARCHAR(255) NOT NULL,
    business_account_id UUID,
    
    status VARCHAR(50) NOT NULL DEFAULT 'draft', -- draft, sent, under_negotiation, approved, expired, converted
    valid_until TIMESTAMP WITH TIME ZONE NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    grand_total DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    
    terms_conditions TEXT,
    revision_count INT NOT NULL DEFAULT 0,
    converted_order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);
CREATE INDEX idx_quotes_lookup ON quotations(tenant_id, customer_id);

-- 4. QUOTATION ITEMS
CREATE TABLE quotation_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quotation_id UUID NOT NULL REFERENCES quotations(id) ON DELETE CASCADE,
    product_id UUID NOT NULL,
    variant_id UUID,
    sku VARCHAR(100) NOT NULL,
    qty_requested DECIMAL(15, 4) NOT NULL,
    unit_price_offered DECIMAL(15, 4) NOT NULL,
    discount_amount DECIMAL(15, 4) DEFAULT 0.0000,
    grand_total DECIMAL(15, 4) NOT NULL
);

-- 5. ORDER HOLDS (Fraud protection and compliance flags)
CREATE TABLE order_holds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    hold_type VARCHAR(100) NOT NULL, -- fraud_review, payment_verification, manual_hold, compliance_hold, tax_review
    reason_description TEXT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'active', -- active, released
    
    released_by VARCHAR(255),
    released_at TIMESTAMP WITH TIME ZONE,
    release_notes TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_order_holds_active ON order_holds(order_id) WHERE status = 'active';

-- 6. SHIPMENT PACKAGES (Fulfillment tracking)
CREATE TABLE shipment_packages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    warehouse_id UUID NOT NULL, -- sourcing physical facility
    package_number VARCHAR(100) UNIQUE NOT NULL, -- e.g. 'PKG-20260716-4411'
    
    status VARCHAR(50) NOT NULL DEFAULT 'pending', -- pending, picking, packed, ready_to_ship, shipped, delivered, failed
    carrier_name VARCHAR(100),
    tracking_code VARCHAR(100),
    shipping_label_url TEXT,
    
    weight_kg DECIMAL(8, 3),
    dimensions_json JSONB DEFAULT '{}'::jsonb,
    shipped_at TIMESTAMP WITH TIME ZONE,
    delivered_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. SHIPMENT PACKAGE ITEMS
CREATE TABLE shipment_package_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    package_id UUID NOT NULL REFERENCES shipment_packages(id) ON DELETE CASCADE,
    order_item_id UUID NOT NULL REFERENCES order_items(id) ON DELETE RESTRICT,
    qty_packaged DECIMAL(15, 4) NOT NULL
);

-- 8. RETURN MERCHANDISE AUTHORIZATION (RMA)
CREATE TABLE rma_returns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    return_number VARCHAR(100) UNIQUE NOT NULL, -- e.g. 'RMA-20260716-0012'
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,
    
    status VARCHAR(50) NOT NULL DEFAULT 'submitted', -- submitted, approved, received, inspected, completed, rejected
    resolution_preference VARCHAR(100) NOT NULL, -- refund, replacement, store_credit
    
    refund_amount DECIMAL(15, 4) DEFAULT 0.0000,
    initiator_id VARCHAR(255) NOT NULL,
    approver_id VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. RMA RETURN ITEMS
CREATE TABLE rma_return_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rma_id UUID NOT NULL REFERENCES rma_returns(id) ON DELETE CASCADE,
    order_item_id UUID NOT NULL REFERENCES order_items(id) ON DELETE RESTRICT,
    qty_returned DECIMAL(15, 4) NOT NULL,
    qty_received DECIMAL(15, 4) DEFAULT 0.0000,
    condition_code VARCHAR(100) NOT NULL DEFAULT 'uninspected', -- uninspected, perfect_resellable, damaged, opened_unusable
    reason_code TEXT NOT NULL -- fitment_issue, performance_failure, shipping_error, changed_mind
);

-- 10. TRANSACTIONAL OUTBOX (Ensuring eventual consistency across event streams)
CREATE TABLE order_outbox (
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
CREATE INDEX idx_order_outbox_pending ON order_outbox(status) WHERE status = 'pending';
```

---

## 4. Entity Relationship Diagram (ERD)

```
                       ┌───────────────────────┐
                       │       TENANTS         │
                       └───────────┬───────────┘
                                   │
         ┌─────────────────────────┼─────────────────────────┐
         │ 1                       │ 1                       │ 1
         │                         │                         │
         │ *                       │ *                       │ *
┌────────┴─────────┐      ┌────────┴─────────┐      ┌────────┴─────────┐
│   QUOTATIONS     │      │     ORDERS       │      │   RMA_RETURNS    │
└────────┬─────────┘      └────────┬─────────┘      └────────┬─────────┘
         │ 1                       │                         │ 1
         │                         ├────────────────┐        │
         │ *                       │ 1              │ 1      │ *
┌────────┴─────────┐      ┌────────┴─────────┐      │       ┌┴─────────────────┐
│  QUOTE_ITEMS     │      │   ORDER_ITEMS    │      │       │ RMA_RETURN_ITEMS │
└──────────────────┘      └────────▲─────────┘      │       └──────────────────┘
                                   │                │ 1
                                   │                │
                                   │ 1              │ *
                          ┌────────┴─────────┐     ┌┴──────────────────┐
                          │SHIPMENT_PKG_ITEMS│     │    ORDER_HOLDS    │
                          └────────▲─────────┘     └───────────────────┘
                                   │
                                   │ *
                                   │ 1
                          ┌────────┴─────────┐
                          │SHIPMENT_PACKAGES │
                          └──────────────────┘
```

---

## 5. REST API Contracts

Versioned, schema-validated controllers facilitating reliable integration workflows.

### 5.1 POST `/api/v1/orders` (Submit New Customer Order)

Triggers the atomic evaluation chain (Item catalog check $\rightarrow$ Pricing lock $\rightarrow$ Tax calculation $\rightarrow$ Inventory Reservation holding) within a secure runtime.

#### Request Payload:
```json
{
  "customerId": "usr_981a7d",
  "customerEmail": "prakash.rao@gmail.com",
  "orderType": "B2C",
  "orderChannel": "web",
  "currency": "INR",
  "shippingAddress": {
    "street": "Plot 14, Phase III, Sector 5",
    "city": "Gurgaon",
    "state": "Haryana",
    "country": "India",
    "pincode": "122016",
    "phone": "+91-98110-02233"
  },
  "billingAddress": {
    "street": "Plot 14, Phase III, Sector 5",
    "city": "Gurgaon",
    "state": "Haryana",
    "country": "India",
    "pincode": "122016"
  },
  "items": [
    {
      "productId": "8a8f23bf-f311-477d-8951-bdf0cdbcde81",
      "variantId": "c42b232e-11ab-412f-9811-2e11acbd8910",
      "sku": "LAJO-RUN-PRO-RED-08",
      "qtyOrdered": 1.0000,
      "pricingSnapshotId": "prc_promo_summer_25",
      "taxSnapshotId": "tax_gst_footwear_18"
    }
  ],
  "customMetadata": {
    "referralSource": "newsletter_july"
  }
}
```

#### Success Response (`201 Created`):
```json
{
  "success": true,
  "data": {
    "orderId": "ee48a002-1209-411a-bcdd-f891012abff6",
    "orderNumber": "ORD-20260716-1023",
    "status": "pending",
    "subtotal": 3500.0000,
    "totalTax": 630.0000,
    "totalDiscount": 350.0000,
    "shippingCharge": 150.0000,
    "grandTotal": 3930.0000,
    "version": 1
  }
}
```

---

### 5.2 POST `/api/v1/orders/:id/holds` (Apply Execution Hold)

Locks execution of pick-pack operations while specific compliance elements are audited.

#### Request Payload:
```json
{
  "holdType": "fraud_review",
  "reasonDescription": "Payment geolocation profile mismatches card billing country registry."
}
```

#### Success Response (`200 OK`):
```json
{
  "success": true,
  "data": {
    "holdId": "a42ba8bc-0111-44cd-9911-c91823bcda9a",
    "orderId": "ee48a002-1209-411a-bcdd-f891012abff6",
    "holdType": "fraud_review",
    "status": "active"
  }
}
```

---

### 5.3 POST `/api/v1/orders/quotes/convert` (Convert Approved Quote to Order)

Transforms negotiated quote into locked order draft, releasing quote reservation codes.

#### Request Payload:
```json
{
  "quotationId": "df112aaa-0099-4c1d-bcc8-382901abcf81",
  "notes": "Conversion triggered by wholesale client payment deposit"
}
```

#### Success Response (`200 OK`):
```json
{
  "success": true,
  "data": {
    "orderId": "ee48a002-1209-411a-bcdd-f891012abff6",
    "orderNumber": "ORD-20260716-1023",
    "convertedFromQuote": "QT-20260716-1144",
    "status": "confirmed"
  }
}
```

---

## 6. Service Layer Design

TypeScript signatures for core orchestrators of order state transformations, return notes, and fulfillment.

```typescript
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Order, OrderItem, OrderHold, ShipmentPackage, RMAReturn } from "../../types/store";

export interface SubmitOrderDTO {
  customerId: string;
  customerEmail: string;
  orderType: "B2C" | "B2B" | "POS" | "Marketplace";
  orderChannel: string;
  currency: string;
  shippingAddress: any;
  billingAddress: any;
  items: Array<{
    productId: string;
    variantId?: string;
    sku: string;
    qtyOrdered: number;
    pricingSnapshotId: string;
    taxSnapshotId: string;
  }>;
  customMetadata?: any;
}

export interface FulfillmentPlan {
  orderId: string;
  allocations: Array<{
    warehouseId: string;
    items: Array<{ sku: string; qty: number }>;
  }>;
}

/**
 * Service orchestrating order transitions
 */
export interface IOrderLifecycleService {
  submitOrder(tenantId: string, dto: SubmitOrderDTO): Promise<Order>;
  confirmOrder(tenantId: string, orderId: string, expectedVersion: number): Promise<boolean>;
  cancelOrder(tenantId: string, orderId: string, reason: string): Promise<boolean>;
  completeOrder(tenantId: string, orderId: string): Promise<boolean>;
}

export interface IOrderHoldService {
  applyHold(tenantId: string, orderId: string, holdType: string, reason: string): Promise<OrderHold>;
  releaseHold(tenantId: string, holdId: string, managerId: string, notes: string): Promise<boolean>;
}

export interface IFulfillmentPlanningService {
  /**
   * Evaluates available stocks across warehouses (Inventory SDK) to route item packaging splits.
   */
  generateFulfillmentPlan(tenantId: string, orderId: string): Promise<FulfillmentPlan>;
  createShipmentPackage(tenantId: string, plan: FulfillmentPlan): Promise<ShipmentPackage[]>;
}
```

---

## 7. Repository Interfaces

Strict interface definition abstracting active database engines.

```typescript
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Order, OrderItem, OrderHold } from "../entities";

export interface IOrderRepository {
  findById(id: string): Promise<Order | null>;
  findByNumber(tenantId: string, orderNumber: string): Promise<Order | null>;
  save(order: Order): Promise<void>;
  updateStatusAndVersion(
    orderId: string,
    newStatus: string,
    expectedVersion: number
  ): Promise<boolean>; // Mitigates currency/state transition race-conditions
  
  findActiveHolds(orderId: string): Promise<OrderHold[]>;
  saveHold(hold: OrderHold): Promise<void>;
}

export interface IQuotationRepository {
  findById(id: string): Promise<any | null>;
  save(quote: any): Promise<void>;
  updateQuoteStatus(id: string, status: string): Promise<boolean>;
}
```

---

## 8. Domain Events

Outbox messages dispatched following order commits to maintain eventual consistency.

```typescript
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface IOrderDomainEvent {
  eventId: string;
  eventName: string;
  occurredOn: Date;
  tenantId: string;
}

export interface OrderCreatedEvent extends IOrderDomainEvent {
  eventName: "OrderCreated";
  orderId: string;
  orderNumber: string;
  customerId: string;
  grandTotal: number;
}

export interface OrderConfirmedEvent extends IOrderDomainEvent {
  eventName: "OrderConfirmed";
  orderId: string;
  orderNumber: string;
  grandTotal: number;
}

export interface OrderHoldPlacedEvent extends IOrderDomainEvent {
  eventName: "OrderHoldPlaced";
  orderId: string;
  holdId: string;
  holdType: string;
}

export interface OrderHoldReleasedEvent extends IOrderDomainEvent {
  eventName: "OrderHoldReleased";
  orderId: string;
  holdId: string;
  holdType: string;
}

export interface OrderShippedEvent extends IOrderDomainEvent {
  eventName: "OrderShipped";
  orderId: string;
  orderNumber: string;
  shipmentPackageId: string;
  trackingCode: string;
}

export interface OrderCompletedEvent extends IOrderDomainEvent {
  eventName: "OrderCompleted";
  orderId: string;
  orderNumber: string;
}

export interface OrderCancelledEvent extends IOrderDomainEvent {
  eventName: "OrderCancelled";
  orderId: string;
  orderNumber: string;
  refundReferenceCode?: string;
}

export interface OrderSplitEvent extends IOrderDomainEvent {
  eventName: "OrderSplit";
  originalOrderId: string;
  subOrderIds: string[];
}
```

---

## 9. Order SDK Design

Programmatic interface exposing order summaries and actions to other platform systems.

```typescript
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SDKOrderSummary {
  orderId: string;
  orderNumber: string;
  status: string;
  customerId: string;
  grandTotal: number;
  hasActiveHolds: boolean;
}

export interface SDKRMAValidationRequest {
  orderId: string;
  sku: string;
  qtyReturned: number;
}

export interface ILajoOrderSDK {
  /**
   * Retrieves active summary profiles to validate checkout conditions in adjacent POS systems.
   */
  getOrderSummary(tenantId: string, orderId: string): Promise<SDKOrderSummary>;

  /**
   * Validates if specific returned items fit within valid order quantities limits.
   */
  validateReturnRequest(tenantId: string, req: SDKRMAValidationRequest): Promise<{ isValid: boolean; remainingEligibleQty: number }>;

  /**
   * Registers a customer return dispatch directly from customer portals.
   */
  submitRMAReturn(
    tenantId: string,
    orderId: string,
    items: Array<{ sku: string; qty: number; reason: string }>
  ): Promise<{ returnNumber: string; success: boolean }>;
}
```

---

## 10. Validation Rules

1. **State Machine Transitions Protection**:
   Order statuses can progress ONLY according to the approved State Machine pathway:
   * `draft` $\rightarrow$ `pending`
   * `pending` $\rightarrow$ `confirmed` (Once inventory reservations are confirmed and holds checked)
   * `confirmed` $\rightarrow$ `processing`
   * `processing` $\rightarrow$ `ready_to_ship` (Once package lists match total items count)
   * `ready_to_ship` $\rightarrow$ `shipped`
   * `shipped` $\rightarrow$ `completed` (Once receipt delivery proof is validated)
   * Any direct status modifications violating this trajectory (e.g. `draft` $\rightarrow$ `completed`) must instantly fail with an `InvalidWorkflowTransitionException`.
2. **Hold Lock Enforcement**:
   No shipment packages can be picked, packed, or generated (`createShipmentPackage` is locked) if there resides even a single `active` record in the `order_holds` table for the matching `order_id`.
3. **Price Drift Guard**:
   Upon transition from `draft` to `pending`, the Order Validation Engine requests Pricing locks validation from the Pricing SDK. If computed totals vary by more than the configured tolerance margin (e.g., $>\pm 0.5\%$), the checkout process is suspended, forcing basket hydration refresh.
4. **Zero Residual Returns Lock**:
   Accumulated items returned under RMAs cannot exceed the ordered count for that order line item:
   $$\sum \text{qty\_returned} \le \text{qty\_ordered}$$

---

## 11. Permission Matrix

Role-Based Access Controls securing the checkout and return channels.

| Action / Operation | Super Admin | Sales Ops | Branch POS Cashier | Customer Support | End User |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **View Storewide Orders** | ✅ Yes | ✅ Yes | ⚠️ Branch Scope Only | ✅ Yes | ❌ No |
| **Confirm Order Payment** | ✅ Yes | ✅ Yes | ✅ Yes | ❌ No | ❌ No |
| **Apply / Release Holds** | ✅ Yes | ✅ Yes | ❌ No | ⚠️ View Only | ❌ No |
| **Initiate Fulfillment Split** | ✅ Yes | ✅ Yes | ❌ No | ❌ No | ❌ No |
| **Authorize RMA Return** | ✅ Yes | ✅ Yes | ✅ Yes (In Store) | ✅ Yes | ⚠️ Request Only |
| **Delete Order (Soft)** | ✅ Yes | ❌ No | ❌ No | ❌ No | ❌ No |

---

## 12. Future Plugin Strategy

1. **Subscription Engine Extensions**:
   Allows subscription schedulers (e.g., "Monthly Coffee Club Delivery") to automatically trigger recurring order drafts matching customer interval selections, calling pricing models dynamically before dispatch.
2. **Pre-Order & Backorder Queues**:
   Enables specialized checkout routines bypass stock level requirements, creating pre-allocated reservations tied to anticipated supplier PO delivery dates under the Purchase Engine.
3. **Multi-Carrier Label Generation Integrations**:
   Provides decoupled webhooks hook-ins for external parcel aggregators (e.g., DHL, FedEx, Delhivery) to generate dynamic airway bills, retrieve packing slips, and register shipment tracking codes back to packaging ledgers.

---

## 13. Order Workflow State Machine

The workflow state progression is structured as follows, managed asynchronously by the Lajo Workflow Engine to prevent hard-coded logic limits:

```
                      ┌──────────────┐
                      │    DRAFT     │
                      └──────┬───────┘
                             │
                             ▼
                      ┌──────────────┐
                      │   PENDING    │
                      └──────┬───────┘
                             │ (Payment Verified & Holds Checked)
                             ▼
                      ┌──────────────┐
                      │  CONFIRMED   │
                      └──────┬───────┘
                             │ (Allocation & Sourcing Plan Generated)
                             ▼
                      ┌──────────────┐
                      │  PROCESSING  │
                      └──────┬───────┘
                             │ (Picking & Packing Completed)
                             ▼
                      ┌──────────────┐
                      │READY TO SHIP │
                      └──────┬───────┘
                             │ (Carrier Pickup & Label Dispatch)
                             ▼
                      ┌──────────────┐
                      │   SHIPPED    │
                      └──────┬───────┘
                             │ (Delivery Handshake Proof Received)
                             ▼
                      ┌──────────────┐
                      │  COMPLETED   │
                      └──────────────┘
```

---

## 14. Fulfillment Planning Contract

```typescript
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface IFulfillmentPlanner {
  /**
   * Plans the allocation of items from appropriate warehouses/branches
   */
  planFulfillment(
    tenantId: string,
    orderId: string,
    strategy: "single_source" | "nearest_split" | "priority_allocation"
  ): Promise<{
    planId: string;
    isSplitRequired: boolean;
    allocations: Array<{
      sourceWarehouseId: string;
      items: Array<{
        sku: string;
        quantity: number;
        estimatedShipmentDays: number;
      }>;
    }>;
  }>;
}
```

---

## 15. Quote-to-Order Conversion Flow

1. **Quote Generation**: An agent or customer creates a wholesale quotation request (`Quotations` table). Items are locked with temporary pricing agreements and dynamic validities (`valid_until` timestamp).
2. **Review & Revisions**: The merchant and purchaser update lines, increments, or shipping estimates, incrementing the `revision_count` to preserve history logs.
3. **Approval Check**: Once terms match, the status is set to `approved`.
4. **Atomic Reservation Hook**: During check out, the engine calls the **Inventory SDK** to establish a POS/B2B inventory reservation block.
5. **Final Order Conversion**: The quote converts into an order (`status: confirmed`, referencing `converted_order_id`). The reservation is carried forward, preventing any stock allocation conflicts.
