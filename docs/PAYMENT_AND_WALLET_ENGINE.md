# Lajo Store OS — Payment & Wallet Engine Foundation
## Enterprise Architecture & Technical Specification (Phase 14)

This architectural specification defines the **Payment & Wallet Engine Foundation** for Lajo Store OS. The Payment Engine coordinates financial transactional orchestration, authorization flows, and atomic ledger auditing. Following core domain separation rules, it abstracts all dynamic gateways through a modular plugin interface and governs user credits, refunds, B2B account limits, and settlements securely.

---

## 1. Payment Domain Architecture

The Payment and Wallet platform is designed around **Domain-Driven Design (DDD)** and **Clean Architecture**. It isolates gateway connections via port-adapter mappings, ensuring the core remains free from vendor-specific parameters or SDK dependencies.

### 1.1 Core Engine Modules

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                            LAJO PAYMENT & WALLET CORE                            │
├─────────────────────────┬───────────────────────────┬────────────────────────────┤
│ 💳 Payment Orchestrator │ 🗺️ Gateway Registry       │ ⚡ Payment Intent Engine   │
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ 👛 Wallet Engine        │ 📖 Immutable Ledger       │ 🔄 Refund Engine           │
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ 💰 Settlement Engine    │ ⚖️ Reconciliation Engine   │ 🧾 Credit & Debit Notes    │
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ 🔌 Payment SDK          │ 💼 Wallet SDK             │ 🔔 Payment Event Engine    │
└─────────────────────────┴───────────────────────────┴────────────────────────────┘
```

1. **Payment Engine**: The central coordinator executing state transitions for transaction requests, validating balances and coordinating gateway handshakes.
2. **Payment Intent Engine**: Handles the complete lifecycle of dynamic payment intents (Created, Authorized, Captured, Expired, Refunded). Includes idempotency keys to mitigate double-charge issues.
3. **Gateway Registry**: Dynamically loads, enables, disables, and priorities payment adapters (Stripe, Razorpay, PhonePe, PayPal, Square). No gateways are ever hardcoded.
4. **Wallet Engine**: Manages user balances across distinct structural types (Customer, Business, Vendor, Delivery, Rewards, Store Credit).
5. **Transaction Ledger**: Writes double-entry bookkeeping ledgers ensuring absolute transaction immutability. No ledger entries can ever be deleted; corrections require reversal entries.
6. **Refund Engine**: Implements the multi-stage refund approval process, handling gateway-level and store-credit-level disbursements.
7. **Settlement Engine**: Calculates and dispatches gateway and marketplace vendor payouts based on configured commissions and cycles.
8. **Reconciliation Engine**: Automates comparison checks between local ledgers, bank spreadsheets, and gateway report logs to isolate mismatches.
9. **Credit / Debit Note Engines**: Automatically issues compliance-ready credit notes for returned order balances or debit notes for top-ups.

---

## 2. Folder Structure

```
lajo-payment-engine/
├── src/
│   ├── domain/                         # Pure Domain logic (No framework dependencies)
│   │   ├── aggregates/                 # Core aggregate roots (PaymentAggregate, WalletAggregate)
│   │   ├── entities/                   # Domain entities (LedgerEntry, RefundClaim, SettlementBatch)
│   │   ├── value-objects/              # Immutable value objects (IdempotencyKey, CurrencyAmount)
│   │   ├── exceptions/                 # Custom domain exceptions (LedgerBalanceMismatchException)
│   │   ├── events/                     # System-wide events (PaymentCapturedEvent, WalletCreditedEvent)
│   │   └── repositories/               # Repository interfaces (Contracts for persistence layers)
│   │
│   ├── application/                    # Application use cases and interfaces
│   │   ├── use-cases/                  # Commands & Queries (CreatePaymentIntent, ProcessRefund, ReconcileGateway)
│   │   ├── dtos/                       # Versioned input/output transfer objects
│   │   ├── services/                   # Internal orchestrators (LedgerService, SettlementCalculator)
│   │   └── sdk/                        # Core SDK (Facade exposed to frontends and external engines)
│   │       ├── payment-sdk.ts          # Programmatic gate for orders and integrations
│   │       └── wallet-sdk.ts           # Customer & business credit operations
│   │
│   ├── infrastructure/                 # External technologies integration
│   │   ├── persistence/                # PostgreSQL schematics configured in Drizzle
│   │   │   └── drizzle/
│   │   │       ├── schema.ts           # PostgreSQL relational tables
│   │   │       └── migrations/         # Migration scripts
│   │   ├── plugins/                    # Gateway Adapters (StripeAdapter, RazorpayAdapter, PayPalAdapter)
│   │   └── workers/                    # Event listeners processing outbox streams
│   │
│   └── presentation/                   # Public interfaces
│       ├── controllers/                # REST Controllers (v1) for Payments, Wallets, and Audits
│       └── middlewares/                # PCI-aware secure headers, Tenant verification, RBAC check
```

---

## 3. PostgreSQL Schema

Designed to support multi-tenancy, enforce strict transactional immutability, and comply with PCI-DSS audit frameworks.

```sql
-- Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PAYMENT INTENTS
CREATE TABLE payment_intents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    order_id VARCHAR(255) NOT NULL, -- Decoupled order hook
    customer_id VARCHAR(255) NOT NULL,
    
    amount DECIMAL(15, 4) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    exchange_rate DECIMAL(15, 6) NOT NULL DEFAULT 1.000000,
    
    status VARCHAR(50) NOT NULL DEFAULT 'requires_payment_method', -- requires_payment_method, requires_confirmation, requires_capture, processing, succeeded, canceled, expired
    payment_method VARCHAR(50) NOT NULL, -- cash, card, upi, net_banking, wallet, bank_transfer, store_credit, cheque, pos_terminal
    
    gateway_name VARCHAR(100) NOT NULL, -- stripe, razorpay, phonepe, manual
    gateway_intent_id VARCHAR(255), -- Reference code returned by remote provider
    idempotency_key VARCHAR(255) UNIQUE NOT NULL,
    
    ip_address VARCHAR(45),
    metadata JSONB DEFAULT '{}'::jsonb,
    
    version INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX idx_payment_intents_order ON payment_intents(tenant_id, order_id);
CREATE INDEX idx_payment_intents_gateway ON payment_intents(gateway_name, gateway_intent_id);

-- 2. TRANSACTIONS LEDGER (Immutable double-entry book)
CREATE TABLE payment_ledger (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    payment_intent_id UUID REFERENCES payment_intents(id) ON DELETE RESTRICT,
    
    transaction_type VARCHAR(50) NOT NULL, -- payment, refund, settlement, wallet_credit, wallet_debit, chargeback, adjustment
    amount DECIMAL(15, 4) NOT NULL, -- Positive for credits, negative for debits
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    
    source_wallet_id UUID,
    destination_wallet_id UUID,
    
    reconciliation_status VARCHAR(50) NOT NULL DEFAULT 'unreconciled', -- unreconciled, reconciled, flag_discrepancy
    audit_signature TEXT NOT NULL, -- SHA256 cryptographic check of previous ledger line + current values to prevent tampering
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_ledger_reconciliation ON payment_ledger(tenant_id, reconciliation_status);

-- 3. WALLETS MASTER
CREATE TABLE wallets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    owner_id VARCHAR(255) NOT NULL, -- Customer ID, Vendor ID, or Delivery Agent ID
    wallet_type VARCHAR(50) NOT NULL DEFAULT 'customer', -- customer, business, vendor, delivery, rewards, store_credit
    
    balance DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    
    status VARCHAR(50) NOT NULL DEFAULT 'active', -- active, locked, suspended
    version INT NOT NULL DEFAULT 1, -- Optimistic concurrency lock
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX idx_wallets_owner ON wallets(tenant_id, owner_id, wallet_type);

-- 4. REFUND CLAIMS
CREATE TABLE refund_claims (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    payment_intent_id UUID NOT NULL REFERENCES payment_intents(id) ON DELETE RESTRICT,
    
    refund_amount DECIMAL(15, 4) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    
    status VARCHAR(50) NOT NULL DEFAULT 'pending_approval', -- pending_approval, approved, processing, succeeded, rejected
    refund_destination VARCHAR(50) NOT NULL DEFAULT 'original_source', -- original_source, store_wallet
    
    reason TEXT NOT NULL,
    initiated_by VARCHAR(255) NOT NULL,
    approved_by VARCHAR(255),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. SETTLEMENT BATCHES
CREATE TABLE settlement_batches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    destination_entity_id VARCHAR(255) NOT NULL, -- Vendor ID, Delivery Agent ID, or Marketplace Org
    settlement_type VARCHAR(50) NOT NULL, -- vendor_settlement, delivery_settlement, marketplace_commission
    
    amount_total DECIMAL(15, 4) NOT NULL,
    currency VARCHAR(10) NOT NULL,
    
    status VARCHAR(50) NOT NULL DEFAULT 'scheduled', -- scheduled, processing, completed, failed
    gateway_payout_id VARCHAR(255),
    
    scheduled_date DATE NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. RECONCILIATION AUDITS
CREATE TABLE reconciliation_audits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    gateway_name VARCHAR(100) NOT NULL,
    report_reference_code VARCHAR(255) NOT NULL,
    
    total_records_processed INT NOT NULL,
    mismatches_detected INT NOT NULL DEFAULT 0,
    mismatch_report JSONB DEFAULT '{}'::jsonb,
    
    status VARCHAR(50) NOT NULL DEFAULT 'completed', -- completed, reviewed, manual_intervention_required
    executed_by VARCHAR(255) NOT NULL,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

---

## 4. Entity Relationship Diagram (ERD)

```
                       ┌─────────────────────────┐
                       │     PAYMENT_INTENTS     │
                       └────────────┬────────────┘
                                    │
         ┌──────────────────────────┼──────────────────────────┐
         │ 1                        │ 1                        │ 1
         │                          │                          │
         │ *                        │ *                        │ *
┌────────┴─────────┐       ┌────────┴─────────┐       ┌────────┴─────────┐
│  PAYMENT_LEDGER  │       │  REFUND_CLAIMS   │       │ RECONCILIATIONS  │
└────────┬─────────┘       └──────────────────┘       └──────────────────┘
         │ * (Source / Dest Wallet Reference)
         │
         │ *
┌────────┴─────────┐
│     WALLETS      │
└──────────────────┘
```

---

## 5. REST API Contracts

### 5.1 POST `/api/v1/payments/intents` (Create Payment Intent)
Registers intent to execute a checkout transaction, binding and allocating idempotency codes.

#### Request Payload:
```json
{
  "orderId": "ord_88ab12",
  "customerId": "usr_991b",
  "amount": 2499.0000,
  "currency": "INR",
  "paymentMethod": "card",
  "gatewayName": "stripe",
  "idempotencyKey": "idem_882901a_bb11"
}
```

#### Success Response (`201 Created`):
```json
{
  "success": true,
  "data": {
    "intentId": "e0a120cb-8812-4cfb-bca1-002bbab33121",
    "orderId": "ord_88ab12",
    "amount": 2499.0000,
    "status": "requires_confirmation",
    "expiresAt": "2026-07-16T01:17:51Z"
  }
}
```

---

### 5.2 POST `/api/v1/payments/refunds` (Trigger Refund Process)
Creates a refund claim to return customer funds, with configurable target destination rules.

#### Request Payload:
```json
{
  "paymentIntentId": "e0a120cb-8812-4cfb-bca1-002bbab33121",
  "refundAmount": 1200.0000,
  "refundDestination": "store_wallet",
  "reason": "RMA return authorization approved by support inspector"
}
```

#### Success Response (`200 OK`):
```json
{
  "success": true,
  "data": {
    "refundClaimId": "rc_9921_bcda",
    "refundAmount": 1200.0000,
    "status": "pending_approval"
  }
}
```

---

## 6. Service Layer Design

```typescript
export interface CreateIntentDTO {
  orderId: string;
  customerId: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  gatewayName: string;
  idempotencyKey: string;
}

export interface IWalletService {
  creditWallet(tenantId: string, ownerId: string, amount: number, walletType: string, reason: string): Promise<number>;
  debitWallet(tenantId: string, ownerId: string, amount: number, walletType: string, reason: string): Promise<number>;
  getWalletBalance(tenantId: string, ownerId: string, walletType: string): Promise<number>;
}

export interface IPaymentLifecycleService {
  createIntent(tenantId: string, dto: CreateIntentDTO): Promise<any>;
  confirmPayment(tenantId: string, intentId: string, expectedGatewayStatus: string): Promise<boolean>;
  voidPayment(tenantId: string, intentId: string): Promise<boolean>;
}
```

---

## 7. Repository Interfaces

```typescript
export interface IPaymentRepository {
  findIntentById(id: string): Promise<any | null>;
  findIntentByIdempotencyKey(key: string): Promise<any | null>;
  saveIntent(intent: any): Promise<void>;
  saveLedgerEntry(entry: any): Promise<void>;
}

export interface IWalletRepository {
  findWalletByOwner(tenantId: string, ownerId: string, walletType: string): Promise<any | null>;
  saveWallet(wallet: any): Promise<void>;
  saveReversalEntry(ledgerId: string, reason: string): Promise<void>;
}
```

---

## 8. Domain Events

```typescript
export interface PaymentIntentCreatedEvent {
  eventName: "PaymentIntentCreated";
  intentId: string;
  orderId: string;
  amount: number;
}

export interface PaymentCapturedEvent {
  eventName: "PaymentCaptured";
  intentId: string;
  orderId: string;
  gatewayName: string;
  amount: number;
}

export interface RefundInitiatedEvent {
  eventName: "RefundInitiated";
  refundClaimId: string;
  intentId: string;
  refundAmount: number;
}

export interface WalletCreditedEvent {
  eventName: "WalletCredited";
  walletId: string;
  ownerId: string;
  amount: number;
  newBalance: number;
}
```

---

## 9. Secure Payment SDK Design

The SDK acts as the programmatic barrier for external systems.

```typescript
export interface LajoPaymentSDK {
  /**
   * Initializes payment token locks and checks fraud profiles before routing checkout flow.
   */
  initializeCheckoutPayment(orderId: string, customerId: string, amount: number): Promise<{ success: boolean; clientSecret: string }>;
  
  /**
   * Validates state with the Gateway Adaptor.
   */
  syncGatewayStatus(intentId: string): Promise<{ status: string; gatewayRef: string }>;
}
```

---

## 10. Secure Wallet SDK Design

```typescript
export interface LajoWalletSDK {
  /**
   * Safe ledger disbursement to deduct store credit securely during checkout checks.
   */
  applyStoreCredit(customerId: string, amount: number): Promise<{ success: boolean; transactionId: string }>;
  
  /**
   * Registers vendor commissions payout blocks to ledger records asynchronously.
   */
  logVendorCommissionPayout(vendorId: string, amount: number): Promise<boolean>;
}
```

---

## 11. Validation Rules

1. **Gateway Isolation Rule**:
   No payment gateway-specific classes can interact with standard ledger methods. All inputs are mapped into clean native transaction models first.
2. **Double-Entry Balance Rule**:
   A wallet debit transaction must always match an equivalent credit ledger line inside the double-entry bookkeeping engine:
   $$\sum \text{Credits} - \sum \text{Debits} = 0$$
3. **Optimistic Locking Guard**:
   Concurrent wallet changes (e.g. multiple parallel checkout attempts) must trigger lock failure and immediately auto-retry the action if the wallet's `version` field changes mid-process.
4. **Idempotency Check**:
   Any incoming `createIntent` action bearing an existing `idempotencyKey` must immediately short-circuit execution, returning the previous cached intent record rather than executing a new database write.

---

## 12. Permission Matrix

| Operation | Super Admin | Finance controller | Customer Support | Gateway Webhook | End User |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Verify Ledger Entries** | ✅ Yes | ✅ Yes | ⚠️ View Only | ❌ No | ❌ No |
| **Approve Large Refunds** | ✅ Yes | ✅ Yes | ❌ No | ❌ No | ❌ No |
| **Force System Reconcile** | ✅ Yes | ✅ Yes | ❌ No | ❌ No | ❌ No |
| **View Wallet Balance** | ✅ Yes | ✅ Yes | ✅ Yes | ❌ No | ⚠️ Own Wallet Only |
| **Register Payout Batch** | ✅ Yes | ✅ Yes | ❌ No | ❌ No | ❌ No |
| **Delete Transaction Ledger**| ❌ Never | ❌ Never | ❌ Never | ❌ Never | ❌ Never |

---

## 13. Gateway Adapter Plugin Contract

Every payment adapter is modularly registered via this contract:

```typescript
export interface IPaymentGatewayAdapter {
  gatewayName: string;
  initializeIntent(amount: number, currency: string, metadata: any): Promise<{ gatewayIntentId: string; clientSecret: string }>;
  capturePayment(gatewayIntentId: string): Promise<{ success: boolean; status: "captured" | "failed"; transactionCode: string }>;
  voidPayment(gatewayIntentId: string): Promise<boolean>;
  executeRefund(gatewayIntentId: string, amount: number): Promise<{ success: boolean; refundReference: string }>;
}
```

---

## 14. Reconciliation Strategy

1. **Daily Report Ingestion**: Background jobs load transaction reports from Stripe, PayPal, and PhonePe via secure SFTP or APIs.
2. **Matching Algorithms**: Transactions are aligned using three distinct parameters:
   * **Idempotency/Gateway Reference Key**
   * **Transaction Amount**
   * **Transaction ISO Timestamp Window ($\pm 5\text{ mins}$)**
3. **Discrepancy Flags**: Entries that do not match are flagged with `mismatch_detected = true`, and marked as `manual_intervention_required` in the `reconciliation_audits` table. Alerts are triggered on the Admin Dashboard for operations review.

---

## 15. Settlement Strategy

1. **Cycle Configurations**: Settlement runs on a scheduled cadence (Daily, Weekly, or T+3) configured on a tenant level.
2. **Payout Verification**: Before executing a payout batch, the system verifies that the corresponding payment intents have reached `succeeded` status, have been successfully reconciled, and do not contain active chargeback/dispute flags.
3. **Commission Splits**: For multi-vendor marketplace transactions, the settlement engine automatically subtracts platform commission before preparing the vendor's credit note.
