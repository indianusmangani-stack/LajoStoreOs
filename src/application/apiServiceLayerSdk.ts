/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// =============================================================================
// LAJO COMMERCE OS — ENTERPRISE API & SERVICE LAYER SDK
// =============================================================================
// Fully typed, Clean Architecture, SOLID, Event-Driven, Multi-Tenant SaaS
// Decoupled from concrete database providers. Uses Repository Interfaces.

import { DATABASE_NAMING_STANDARDS } from "./databaseFoundationSdk";

// -----------------------------------------------------------------------------
// 1. DOMAIN EVENTS SYSTEM
// -----------------------------------------------------------------------------
export interface IDomainEvent {
  eventId: string;
  eventType: string;
  timestamp: string;
  tenantId: string;
  payload: any;
}

export type EventCallback = (event: IDomainEvent) => void | Promise<void>;

export class DomainEventBus {
  private static instance: DomainEventBus;
  private listeners: Map<string, EventCallback[]> = new Map();
  private eventHistory: IDomainEvent[] = [];

  private constructor() {}

  public static getInstance(): DomainEventBus {
    if (!DomainEventBus.instance) {
      DomainEventBus.instance = new DomainEventBus();
    }
    return DomainEventBus.instance;
  }

  public subscribe(eventType: string, callback: EventCallback): void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, []);
    }
    this.listeners.get(eventType)!.push(callback);
  }

  public async publish(event: Omit<IDomainEvent, "eventId" | "timestamp">): Promise<void> {
    const fullEvent: IDomainEvent = {
      ...event,
      eventId: `evt_${Math.random().toString(36).substring(2, 11)}`,
      timestamp: new Date().toISOString()
    };

    this.eventHistory.push(fullEvent);
    const callbacks = this.listeners.get(event.eventType) || [];
    
    // Asynchronous non-blocking dispatch representing Kafka/EventOutbox
    for (const callback of callbacks) {
      try {
        await callback(fullEvent);
      } catch (err) {
        console.error(`[EventBus] Failure dispatching event ${fullEvent.eventType}:`, err);
      }
    }
  }

  public getHistory(): IDomainEvent[] {
    return [...this.eventHistory];
  }

  public clearHistory(): void {
    this.eventHistory = [];
  }
}

// -----------------------------------------------------------------------------
// 2. REPOSITORY & TRANSACTION INTERFACES (Clean Architecture Ports)
// -----------------------------------------------------------------------------
export interface IUnitOfWork {
  tenantId: string;
  startTransaction(): Promise<void>;
  commit(): Promise<void>;
  rollback(): Promise<void>;
}

// -----------------------------------------------------------------------------
// 3. CORE SERVICE LAYER IMPLEMENTATIONS (Application Services)
// -----------------------------------------------------------------------------

// -- 3.1 IDENTITY SERVICE --
export interface AuthUserDTO {
  id: string;
  tenantId: string;
  email: string;
  phone: string;
  roles: string[];
  permissions: string[];
}

export class IdentityService {
  private users: Map<string, any> = new Map();
  private activeSessions: Map<string, string> = new Map();

  constructor(private eventBus: DomainEventBus) {
    // Seed initial admin user for demo simulation
    this.users.set("usr_admin", {
      id: "usr_admin",
      tenantId: "lajo_tenant_01",
      email: "admin@lajo.store",
      phone: "+919876543210",
      roles: ["Store_Admin"],
      permissions: ["catalog.write", "orders.read", "reward.allocate", "accounting.read"]
    });
  }

  public async authenticate(phone: string, tenantId: string): Promise<{ token: string; user: AuthUserDTO }> {
    const user = Array.from(this.users.values()).find(
      (u) => u.phone === phone && u.tenantId === tenantId
    );

    if (!user) {
      throw new Error("Authentication failed: User not registered under this tenant.");
    }

    const token = `jwt_sess_${Math.random().toString(36).substring(2, 15)}`;
    this.activeSessions.set(token, user.id);

    await this.eventBus.publish({
      tenantId,
      eventType: "identity.user.logged_in",
      payload: { userId: user.id, token, device: "POS_Terminal" }
    });

    return { token, user };
  }

  public async validateSession(token: string): Promise<AuthUserDTO | null> {
    const userId = this.activeSessions.get(token);
    if (!userId) return null;
    return this.users.get(userId) || null;
  }
}

// -- 3.2 CATALOG SERVICE --
export interface CreateProductDTO {
  tenantId: string;
  categoryId: string;
  name: string;
  slug: string;
  sku: string;
  basePrice: number;
  weightGrams: number;
}

export class CatalogService {
  private products: Map<string, any> = new Map();

  constructor(private eventBus: DomainEventBus) {}

  public async createProduct(dto: CreateProductDTO, author: string): Promise<any> {
    const productId = `prod_${Math.random().toString(36).substring(2, 9)}`;
    const variantId = `var_${Math.random().toString(36).substring(2, 9)}`;

    const newProduct = {
      id: productId,
      tenantId: dto.tenantId,
      name: dto.name,
      slug: dto.slug,
      categoryId: dto.categoryId,
      variants: [{
        id: variantId,
        sku: dto.sku,
        basePrice: dto.basePrice,
        weight: dto.weightGrams,
        status: "Active"
      }],
      status: "Active",
      createdBy: author,
      createdAt: new Date().toISOString()
    };

    this.products.set(productId, newProduct);

    await this.eventBus.publish({
      tenantId: dto.tenantId,
      eventType: "catalog.product.created",
      payload: { productId, variantId, sku: dto.sku, name: dto.name }
    });

    return newProduct;
  }

  public getAll(tenantId: string): any[] {
    return Array.from(this.products.values()).filter(p => p.tenantId === tenantId);
  }
}

// -- 3.3 INVENTORY SERVICE --
export class InventoryService {
  private stockLevels: Map<string, number> = new Map(); // key: warehouseId_variantId

  constructor(private eventBus: DomainEventBus) {}

  public async adjustStock(tenantId: string, warehouseId: string, variantId: string, delta: number, author: string, reason: string): Promise<number> {
    const key = `${warehouseId}_${variantId}`;
    const current = this.stockLevels.get(key) || 0;
    const next = current + delta;

    if (next < 0) {
      throw new Error(`Insufficient inventory: Operation would resulting in negative stock.`);
    }

    this.stockLevels.set(key, next);

    await this.eventBus.publish({
      tenantId,
      eventType: "inventory.stock.adjusted",
      payload: { warehouseId, variantId, delta, previousStock: current, nextStock: next, reason }
    });

    return next;
  }

  public getStock(warehouseId: string, variantId: string): number {
    return this.stockLevels.get(`${warehouseId}_${variantId}`) || 0;
  }
}

// -- 3.4 ORDER SERVICE --
export interface CheckoutCartItem {
  variantId: string;
  sku: string;
  quantity: number;
  unitPrice: number;
}

export interface PlaceOrderDTO {
  tenantId: string;
  branchId: string;
  customerId: string;
  items: CheckoutCartItem[];
  paymentMethod: "UPI" | "Cash" | "Khata" | "RewardWallet";
}

export class OrderService {
  private orders: Map<string, any> = new Map();

  constructor(
    private eventBus: DomainEventBus,
    private inventoryService: InventoryService,
    private rewardService: RewardService
  ) {}

  public async placeOrder(dto: PlaceOrderDTO, author: string): Promise<any> {
    const orderId = `ord_${Math.random().toString(36).substring(2, 9)}`;
    const orderNumber = `LAJO-ORD-${Date.now().toString().substring(6)}`;

    // 1. Calculate financial summaries
    let subtotal = 0;
    for (const item of dto.items) {
      subtotal += item.unitPrice * item.quantity;
    }
    const taxTotal = Math.round(subtotal * 0.18 * 100) / 100; // 18% GST default representation
    const grandTotal = subtotal + taxTotal;

    const newOrder = {
      id: orderId,
      tenantId: dto.tenantId,
      branchId: dto.branchId,
      customerId: dto.customerId,
      orderNumber,
      items: dto.items,
      subtotal,
      taxTotal,
      grandTotal,
      paymentStatus: "Unpaid",
      fulfillmentStatus: "Pending",
      status: "Open",
      createdAt: new Date().toISOString()
    };

    this.orders.set(orderId, newOrder);

    // Emit event
    await this.eventBus.publish({
      tenantId: dto.tenantId,
      eventType: "orders.order.placed",
      payload: { orderId, orderNumber, grandTotal, paymentMethod: dto.paymentMethod }
    });

    return newOrder;
  }
}

// -- 3.5 REWARD FUND SERVICE (FROZEN LOYALTY RULES STRICT COMPLIANCE) --
// Core Rule 1: Allocation to branches is strictly administrative budget, NOT expense.
// Core Rule 2: Wallet allocations or transfers to users are NOT business expense.
// Core Rule 3: ONLY Final Auditor approved Cash Settlement = Recorded Marketing Expense.

export interface CreateRewardBudgetDTO {
  tenantId: string;
  branchId: string;
  amount: number;
  campaignName: string;
}

export interface AllocateRewardDTO {
  tenantId: string;
  walletId: string;
  budgetId: string;
  amount: number;
}

export interface SettlementDTO {
  tenantId: string;
  budgetId: string;
  settledAmount: number;
  auditorId: string;
  notes: string;
}

export class RewardService {
  private budgets: Map<string, any> = new Map();
  private wallets: Map<string, any> = new Map();
  private ledger: any[] = [];

  constructor(private eventBus: DomainEventBus) {}

  public async createBudget(dto: CreateRewardBudgetDTO, author: string): Promise<any> {
    const budgetId = `bud_${Math.random().toString(36).substring(2, 9)}`;
    const newBudget = {
      id: budgetId,
      tenantId: dto.tenantId,
      branchId: dto.branchId,
      allocatedAmount: dto.amount,
      distributedAmount: 0,
      settledAmountExpense: 0, // Zero realized marketing expense initially
      campaignName: dto.campaignName,
      status: "Active",
      createdAt: new Date().toISOString()
    };

    this.budgets.set(budgetId, newBudget);

    await this.eventBus.publish({
      tenantId: dto.tenantId,
      eventType: "reward.budget.created",
      payload: { budgetId, amount: dto.amount, message: `Reward Fund provisioning: Allocation of Internal Marketing Budget allocated to Branch ${dto.branchId}` }
    });

    return newBudget;
  }

  public async distributeToUser(dto: AllocateRewardDTO, author: string): Promise<void> {
    const budget = this.budgets.get(dto.budgetId);
    if (!budget) throw new Error("Reward Budget pool not found.");

    if (budget.allocatedAmount - budget.distributedAmount < dto.amount) {
      throw new Error("Insufficent balance in designated branch marketing campaign pool.");
    }

    // Mutate distributed limits
    budget.distributedAmount += dto.amount;

    let wallet = this.wallets.get(dto.walletId);
    if (!wallet) {
      wallet = { id: dto.walletId, tenantId: dto.tenantId, currentBalance: 0, accumulatedLifetime: 0 };
      this.wallets.set(dto.walletId, wallet);
    }

    wallet.currentBalance += dto.amount;
    wallet.accumulatedLifetime += dto.amount;

    // Log movement in ledger
    this.ledger.push({
      id: `led_${Math.random().toString(36).substring(2, 9)}`,
      walletId: dto.walletId,
      budgetId: dto.budgetId,
      amount: dto.amount,
      transactionType: "PROMOTIONAL_ALLOCATION",
      createdAt: new Date().toISOString()
    });

    await this.eventBus.publish({
      tenantId: dto.tenantId,
      eventType: "reward.funds.allocated",
      payload: { walletId: dto.walletId, budgetId: dto.budgetId, amount: dto.amount, reason: "Customer Referral Loop Validated" }
    });
  }

  public async settleBudgetAsExpense(dto: SettlementDTO, author: string): Promise<any> {
    const budget = this.budgets.get(dto.budgetId);
    if (!budget) throw new Error("Reward budget pool not found.");

    // Enforce Rule: Actual expense recorded ONLY on Audit approved cash settlement
    budget.settledAmountExpense += dto.settledAmount;
    budget.status = "Settled";

    await this.eventBus.publish({
      tenantId: dto.tenantId,
      eventType: "reward.budget.settled",
      payload: {
        budgetId: dto.budgetId,
        settledAmount: dto.settledAmount,
        auditorId: dto.auditorId,
        notes: dto.notes
      }
    });

    return budget;
  }

  public getBudgets(): any[] {
    return Array.from(this.budgets.values());
  }

  public getWallets(): any[] {
    return Array.from(this.wallets.values());
  }

  public getLedger(): any[] {
    return this.ledger;
  }
}

// -- 3.6 ACCOUNTING LOGGING SERVICE --
export class AccountingService {
  private incomeSummaries: any[] = [];
  private operatingExpenses: any[] = [];

  constructor(private eventBus: DomainEventBus, private rewardService: RewardService) {
    // Synchronize to record Marketing Expense ONLY upon reward.budget.settled event trigger
    this.eventBus.subscribe("reward.budget.settled", (event) => {
      this.recordMarketingExpense(
        event.tenantId,
        event.payload.budgetId,
        event.payload.settledAmount,
        `Audit Settlement Ref: ${event.payload.budgetId}. Auditor notes: ${event.payload.notes}`
      );
    });
  }

  public recordMarketingExpense(tenantId: string, budgetId: string, amount: number, description: string): void {
    const expenseId = `exp_${Math.random().toString(36).substring(2, 9)}`;
    const newExpense = {
      id: expenseId,
      tenantId,
      category: "SETTLED_MARKETING_EXPENSE", // Rigid classification code
      amount,
      referenceId: budgetId,
      description,
      spentAt: new Date().toISOString()
    };

    this.operatingExpenses.push(newExpense);
    console.log(`[Accounting] Tax-Approved Realized Marketing Expense Logged: ${amount} INR for Budget ${budgetId}`);
  }

  public recordOperatingExpense(tenantId: string, category: string, amount: number, description: string): void {
    const expenseId = `exp_${Math.random().toString(36).substring(2, 9)}`;
    this.operatingExpenses.push({
      id: expenseId,
      tenantId,
      category,
      amount,
      referenceId: "direct",
      description,
      spentAt: new Date().toISOString()
    });
  }

  public getExpenses(): any[] {
    return this.operatingExpenses;
  }
}

// -----------------------------------------------------------------------------
// 4. API CONTRACT SPECIFICATIONS (OPENAPI V3 JSON COMPLIANT SCHEMA)
// -----------------------------------------------------------------------------
export const ENTERPRISE_OPENAPI_SPEC = {
  openapi: "3.0.3",
  info: {
    title: "Lajo Store OS — Core API Layer",
    description: "Multi-tenant, Event-Driven, highly isolated commerce API system powering POS, PWA, and Web Admin portals.",
    version: "1.0.0"
  },
  servers: [
    {
      url: "https://api.lajo.store/v1",
      description: "Production Gateway"
    }
  ],
  paths: {
    "/auth/login": {
      post: {
        summary: "Device & Representative Authentication",
        description: "Validates credentials and allocates a JWT cryptograph session.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  phone: { type: "string", example: "+919876543210" },
                  tenant_id: { type: "string", example: "lajo_tenant_01" }
                },
                required: ["phone", "tenant_id"]
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Session allocated successfully.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    token: { type: "string" },
                    user: { type: "object" }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/catalog/products": {
      post: {
        summary: "Create Brand Product & Variant SKU",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  tenant_id: { type: "string" },
                  category_id: { type: "string" },
                  name: { type: "string" },
                  slug: { type: "string" },
                  sku: { type: "string" },
                  base_price: { type: "number" }
                }
              }
            }
          }
        },
        responses: {
          "201": { description: "Product Created." }
        }
      }
    },
    "/reward/budget/settle": {
      post: {
        summary: "Admin Approved Marketing Budget Settlement",
        description: "The ONLY transaction that records a promotional campaign as a realized operational marketing expense.",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  budget_id: { type: "string" },
                  settled_amount: { type: "number" },
                  auditor_id: { type: "string" },
                  notes: { type: "string" }
                },
                required: ["budget_id", "settled_amount", "auditor_id"]
              }
            }
          }
        },
        responses: {
          "200": { description: "Budget audited and realized as business marketing expense." }
        }
      }
    }
  }
};

// -----------------------------------------------------------------------------
// 5. INTER-SERVICE RELATIONSHIP FLOW & SEQUENCE DIAGRAMS (MERMAID)
// -----------------------------------------------------------------------------
export const SERVICE_DEPENDENCY_GRAPH = `
graph TD
    Client[Browser PWA / POS App] -->|HTTPS Requests| APIGateway[Core API Gateway V1]
    
    subgraph Security Layer
        APIGateway -->|Authorize| TokenAuth[Token Validating Middleware]
        TokenAuth -->|Authorize Tenant| TenantIsolation[Tenant Context Injector]
    end

    subgraph Service Engines
        TenantIsolation -->|Dispatch| IdentityService[Identity & Session Service]
        TenantIsolation -->|Dispatch| CatalogService[Product Catalog Service]
        TenantIsolation -->|Dispatch| OrderService[Sales Order Service]
        TenantIsolation -->|Dispatch| RewardService[Loyalty Reward Fund Service]
        TenantIsolation -->|Dispatch| AccountingService[Operating Ledger Service]
    end

    subgraph Event Broker
        OrderService -.->|Emit: orders.order.placed| EventBus[Domain Event Bus]
        RewardService -.->|Emit: reward.budget.settled| EventBus
        EventBus -.->|Event Subscription Trigger| AccountingService
    end

    subgraph Relational Database
        IdentityService --> DB[(PostgreSQL Database)]
        CatalogService --> DB
        OrderService --> DB
        RewardService --> DB
    end
`;

export const REWARD_FUND_SEQUENCE_FLOW = `
sequenceDiagram
    autonumber
    actor Admin as Lajo Store Admin
    actor Auditor as Compliance Auditor
    actor Customer as Retail Customer
    participant RS as RewardService
    participant EB as DomainEventBus
    participant AS as AccountingService

    Admin->>RS: createBudget(tenant_id, amount: 50000, campaignName: "Diwali Promo")
    RS-->>EB: Publish: reward.budget.created
    Note over RS,AS: NO marketing expense recorded yet! Budget allocation is simply promotional credit.

    Admin->>RS: distributeToUser(wallet_id, amount: 200)
    RS-->>EB: Publish: reward.funds.allocated
    Note over RS,AS: Wallet distribution is internal marketing allocation. Not recorded as expense.

    Customer->>RS: Redeem points on sales order checkout
    Note over Customer,RS: Point checkout mutations are ledger-only movements.

    Auditor->>RS: settleBudgetAsExpense(budget_id, settledAmount: 35000, auditorId)
    RS-->>EB: Publish: reward.budget.settled (Realized Cash Clearance)
    EB->>AS: Handle "reward.budget.settled" callback
    AS->>AS: recordMarketingExpense(35000)
    Note over AS: SUCCESS: Tax-approved Marketing Expense recorded in Business Ledger!
`;
