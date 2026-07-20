/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DemoOrder, Product } from "../types/store";
import { IOrderDomainEvent } from "../domain/events";

export interface OrderHold {
  id: string;
  orderId: string;
  holdType: "fraud_review" | "payment_verification" | "manual_hold" | "compliance_hold" | "tax_review";
  reasonDescription: string;
  status: "active" | "released";
  releasedBy?: string;
  releasedAt?: string;
  releaseNotes?: string;
  createdAt: string;
}

export interface Quotation {
  id: string;
  quoteNumber: string;
  customerId: string;
  customerName: string;
  status: "draft" | "sent" | "under_negotiation" | "approved" | "expired" | "converted";
  validUntil: string;
  currency: string;
  grandTotal: number;
  items: Array<{
    productId: string;
    sku: string;
    name: string;
    qtyRequested: number;
    unitPriceOffered: number;
    discountAmount: number;
    grandTotal: number;
  }>;
  termsConditions: string;
  revisionCount: number;
  convertedOrderId?: string;
  createdAt: string;
}

export interface RMAReturn {
  id: string;
  returnNumber: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  status: "submitted" | "approved" | "received" | "inspected" | "completed" | "rejected";
  resolutionPreference: "refund" | "replacement" | "store_credit";
  refundAmount: number;
  notes: string;
  items: Array<{
    sku: string;
    name: string;
    qtyOrdered: number;
    qtyReturned: number;
    qtyReceived: number;
    unitPriceOffered: number;
    conditionCode: "uninspected" | "perfect_resellable" | "damaged" | "opened_unusable";
    reasonCode: "fitment_issue" | "performance_failure" | "shipping_error" | "changed_mind";
  }>;
  createdAt: string;
}

export interface OutboxMessage {
  id: string;
  tenantId: string;
  eventType: string;
  payload: any;
  status: "pending" | "processed" | "failed";
  retryCount: number;
  errorMessage?: string;
  createdAt: string;
  processedAt?: string;
}

export interface FulfillmentPlan {
  orderId: string;
  planId: string;
  strategy: "single_source" | "nearest_split" | "priority_allocation";
  isSplitRequired: boolean;
  allocations: Array<{
    sourceWarehouseId: string;
    warehouseName: string;
    items: Array<{
      sku: string;
      name: string;
      quantity: number;
      estimatedShipmentDays: number;
    }>;
  }>;
}

export interface ShipmentPackage {
  id: string;
  orderId: string;
  orderNumber: string;
  warehouseId: string;
  warehouseName: string;
  packageNumber: string;
  status: "pending" | "picking" | "packed" | "ready_to_ship" | "shipped" | "delivered" | "failed";
  carrierName: string;
  trackingCode: string;
  shippedAt?: string;
  deliveredAt?: string;
  weightKg: number;
  items: Array<{
    sku: string;
    name: string;
    qtyPackaged: number;
  }>;
}

// State Machine transitions helper
export const VALID_TRANSITIONS: Record<string, string[]> = {
  "draft": ["pending", "cancelled"],
  "pending": ["confirmed", "cancelled"],
  "confirmed": ["processing", "cancelled"],
  "processing": ["ready_to_ship", "cancelled"],
  "ready_to_ship": ["shipped", "cancelled"],
  "shipped": ["completed", "returned"],
  "completed": ["returned"],
  "cancelled": [],
  "returned": []
};

export class OrderWorkflowException extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OrderWorkflowException";
  }
}

/**
 * Enterprise Order SDK
 * Serves as the single authority of Order State Orchestrations.
 * Communicates with adjacent engines via simulated adapter hooks.
 */
export class LajoOrderSDK {
  private tenantId = "tenant_lajo_global_01";

  // State Persistence Hooks (using localStorage for robust live simulation)
  private getStorageItem<T>(key: string, defaultValue: T): T {
    const data = localStorage.getItem(`lajo_oe_${key}`);
    return data ? JSON.parse(data) : defaultValue;
  }

  private setStorageItem<T>(key: string, value: T): void {
    localStorage.setItem(`lajo_oe_${key}`, JSON.stringify(value));
  }

  // --- Core Domain Lists ---
  public getHolds(): OrderHold[] {
    return this.getStorageItem<OrderHold[]>("holds", []);
  }

  public saveHolds(holds: OrderHold[]): void {
    this.setStorageItem("holds", holds);
  }

  public getQuotes(): Quotation[] {
    return this.getStorageItem<Quotation[]>("quotes", []);
  }

  public saveQuotes(quotes: Quotation[]): void {
    this.setStorageItem("quotes", quotes);
  }

  public getReturns(): RMAReturn[] {
    return this.getStorageItem<RMAReturn[]>("returns", []);
  }

  public saveReturns(returns: RMAReturn[]): void {
    this.setStorageItem("returns", returns);
  }

  public getOutbox(): OutboxMessage[] {
    return this.getStorageItem<OutboxMessage[]>("outbox", []);
  }

  public saveOutbox(messages: OutboxMessage[]): void {
    this.setStorageItem("outbox", messages);
  }

  public getFulfillmentPlans(): FulfillmentPlan[] {
    return this.getStorageItem<FulfillmentPlan[]>("fulfillment_plans", []);
  }

  public saveFulfillmentPlans(plans: FulfillmentPlan[]): void {
    this.setStorageItem("fulfillment_plans", plans);
  }

  public getShipmentPackages(): ShipmentPackage[] {
    return this.getStorageItem<ShipmentPackage[]>("shipment_packages", []);
  }

  public saveShipmentPackages(packages: ShipmentPackage[]): void {
    this.setStorageItem("shipment_packages", packages);
  }

  // --- Transactions / Commands ---

  /**
   * Validate state transition and advance/set the next status.
   */
  public transitionOrderStatus(
    order: DemoOrder,
    nextStatus: string,
    orders: DemoOrder[],
    setOrders: (o: DemoOrder[]) => void
  ): { success: boolean; message: string; event?: any } {
    const currentStatus = (order.currentWorkflowStep || order.status || "draft").toLowerCase();
    const targetStatus = nextStatus.toLowerCase();

    // Bypass same status
    if (currentStatus === targetStatus) {
      return { success: true, message: `Order already in status ${nextStatus}` };
    }

    // 1. Validation: Transition Check
    const allowed = VALID_TRANSITIONS[currentStatus] || [];
    if (!allowed.includes(targetStatus)) {
      throw new OrderWorkflowException(
        `Invalid Transition: Cannot move order from status '${currentStatus}' directly to '${targetStatus}'. Approved trajectory: ${allowed.join(", ") || "None (End State)"}`
      );
    }

    // 2. Validation: Hold Check (Only if moving forward past confirmed)
    if (["confirmed", "processing", "ready_to_ship", "shipped"].includes(targetStatus)) {
      const activeHolds = this.getHolds().filter(h => h.orderId === order.id && h.status === "active");
      if (activeHolds.length > 0) {
        throw new OrderWorkflowException(
          `Transition Suspended: Order cannot proceed to '${nextStatus}' due to ${activeHolds.length} active hold(s): [${activeHolds.map(h => h.holdType.toUpperCase()).join(", ")}]`
        );
      }
    }

    // Save changes
    const updatedOrders = orders.map(o => {
      if (o.id === order.id) {
        return {
          ...o,
          status: nextStatus,
          currentWorkflowStep: nextStatus
        };
      }
      return o;
    });
    setOrders(updatedOrders);

    // Emit outbox event
    let eventName = "OrderWorkflowAdvanced";
    if (targetStatus === "confirmed") eventName = "OrderConfirmed";
    else if (targetStatus === "shipped") eventName = "OrderShipped";
    else if (targetStatus === "completed") eventName = "OrderCompleted";
    else if (targetStatus === "cancelled") eventName = "OrderCancelled";

    const event = this.pushOutboxEvent(eventName, {
      orderId: order.id,
      orderNumber: order.id.slice(0, 8).toUpperCase(),
      oldStatus: currentStatus,
      newStatus: targetStatus,
      grandTotal: order.total
    });

    return {
      success: true,
      message: `Status successfully transitioned to ${nextStatus}`,
      event
    };
  }

  /**
   * Apply Hold
   */
  public applyHold(orderId: string, holdType: OrderHold["holdType"], reason: string): OrderHold {
    const holds = this.getHolds();
    const newHold: OrderHold = {
      id: `hold_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      orderId,
      holdType,
      reasonDescription: reason,
      status: "active",
      createdAt: new Date().toISOString()
    };

    holds.push(newHold);
    this.saveHolds(holds);

    this.pushOutboxEvent("OrderHoldPlaced", {
      orderId,
      holdId: newHold.id,
      holdType
    });

    return newHold;
  }

  /**
   * Release Hold
   */
  public releaseHold(holdId: string, releasedBy: string, notes: string): void {
    const holds = this.getHolds();
    const target = holds.find(h => h.id === holdId);
    if (!target) return;

    target.status = "released";
    target.releasedBy = releasedBy;
    target.releasedAt = new Date().toISOString();
    target.releaseNotes = notes;

    this.saveHolds(holds);

    this.pushOutboxEvent("OrderHoldReleased", {
      orderId: target.orderId,
      holdId: target.id,
      holdType: target.holdType,
      releasedBy,
      notes
    });
  }

  /**
   * Create Quotation B2B / Negotiation
   */
  public createQuote(quote: Omit<Quotation, "id" | "quoteNumber" | "status" | "revisionCount" | "createdAt">): Quotation {
    const quotes = this.getQuotes();
    const newQuote: Quotation = {
      ...quote,
      id: `qt_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      quoteNumber: `QT-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      status: "draft",
      revisionCount: 1,
      createdAt: new Date().toISOString()
    };

    quotes.push(newQuote);
    this.saveQuotes(quotes);

    this.pushOutboxEvent("QuoteCreated", {
      quoteId: newQuote.id,
      quoteNumber: newQuote.quoteNumber,
      customerId: newQuote.customerId,
      grandTotal: newQuote.grandTotal
    });

    return newQuote;
  }

  /**
   * Convert Quotation to Order
   */
  public convertQuoteToOrder(
    quoteId: string,
    orders: DemoOrder[],
    setOrders: (o: DemoOrder[]) => void
  ): DemoOrder {
    const quotes = this.getQuotes();
    const quote = quotes.find(q => q.id === quoteId);
    if (!quote) throw new Error("Quote not found");

    if (quote.status === "converted") {
      throw new Error("This quotation has already been converted to an order.");
    }

    // Verify validity date
    if (new Date(quote.validUntil) < new Date()) {
      quote.status = "expired";
      this.saveQuotes(quotes);
      throw new Error("Cannot convert Quote: This quotation has expired.");
    }

    // Atomic mock checks
    // 1. Inventory mock hold
    // 2. Convert to Order
    const newOrder: DemoOrder = {
      id: `ord_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      customerName: quote.customerName,
      customerEmail: quote.customerId.includes("@") ? quote.customerId : "wholesale@client.in",
      total: quote.grandTotal,
      itemsCount: quote.items.reduce((acc, c) => acc + c.qtyRequested, 0),
      date: new Date().toLocaleDateString(),
      status: "Confirmed",
      paymentStatus: "Unpaid",
      type: "Sales",
      orderType: "B2B",
      poNumber: `PO-QT-${quote.quoteNumber.split("-")[2]}`,
      creditTerms: "Net 30",
      currentWorkflowStep: "confirmed",
      items: quote.items.map(i => ({ name: i.name, qty: i.qtyRequested, price: i.unitPriceOffered }))
    };

    quote.status = "converted";
    quote.convertedOrderId = newOrder.id;
    this.saveQuotes(quotes);

    setOrders([newOrder, ...orders]);

    this.pushOutboxEvent("QuoteConverted", {
      quoteId: quote.id,
      quoteNumber: quote.quoteNumber,
      orderId: newOrder.id,
      orderNumber: newOrder.id.slice(0, 8).toUpperCase()
    });

    return newOrder;
  }

  /**
   * Submit Returns (RMA) with Zero Residual Return limit checks
   */
  public submitRMA(rma: Omit<RMAReturn, "id" | "returnNumber" | "status" | "refundAmount" | "createdAt">): RMAReturn {
    const returns = this.getReturns();

    // Guard: Return items cannot exceed ordered item quantities (Zero Residual Returns Lock)
    // Check totals in previously completed RMAs for this order
    const previousRMAsForOrder = returns.filter(r => r.orderId === rma.orderId && r.status !== "rejected");

    rma.items.forEach(item => {
      const previouslyReturned = previousRMAsForOrder.reduce((sum, r) => {
        const matchingItem = r.items.find(i => i.sku === item.sku);
        return sum + (matchingItem ? matchingItem.qtyReturned : 0);
      }, 0);

      if (previouslyReturned + item.qtyReturned > item.qtyOrdered) {
        throw new Error(
          `Zero Residual Lock: Cannot return ${item.qtyReturned} of ${item.name} (${item.sku}). Ordered quantity: ${item.qtyOrdered}. Previously returned: ${previouslyReturned}. Remaining eligible: ${item.qtyOrdered - previouslyReturned}`
        );
      }
    });

    const newRMA: RMAReturn = {
      ...rma,
      id: `rma_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      returnNumber: `RMA-2026-${Math.floor(100 + Math.random() * 900)}`,
      status: "submitted",
      refundAmount: rma.items.reduce((sum, i) => sum + (i.qtyReturned * i.unitPriceOffered), 0) * (rma.resolutionPreference === "refund" ? 1 : 0),
      createdAt: new Date().toISOString()
    };

    returns.push(newRMA);
    this.saveReturns(returns);

    this.pushOutboxEvent("RMASubmitted", {
      rmaId: newRMA.id,
      returnNumber: newRMA.returnNumber,
      orderId: newRMA.orderId,
      resolutionPreference: newRMA.resolutionPreference
    });

    return newRMA;
  }

  /**
   * Update RMA status
   */
  public updateRMAStatus(rmaId: string, status: RMAReturn["status"], comments: string): void {
    const returns = this.getReturns();
    const rma = returns.find(r => r.id === rmaId);
    if (!rma) return;

    rma.status = status;
    rma.notes = `${rma.notes}\n[Update ${new Date().toLocaleDateString()}]: Status set to ${status}. Reason/Notes: ${comments}`;

    this.saveReturns(returns);

    if (status === "completed") {
      this.pushOutboxEvent("RMACompleted", {
        rmaId: rma.id,
        returnNumber: rma.returnNumber,
        resolutionPreference: rma.resolutionPreference,
        refundAmount: rma.refundAmount
      });
    } else if (status === "received") {
      this.pushOutboxEvent("RMAReceived", {
        rmaId: rma.id,
        returnNumber: rma.returnNumber,
        receivedItems: rma.items.map(i => ({ sku: i.sku, qty: i.qtyReturned }))
      });
    }
  }

  /**
   * Generate Fulfillment Plan
   */
  public generateFulfillmentPlan(
    order: DemoOrder,
    strategy: "single_source" | "nearest_split" | "priority_allocation"
  ): FulfillmentPlan {
    const plans = this.getFulfillmentPlans();

    // Sourcing rules simulation based on actual order items
    const allocations: FulfillmentPlan["allocations"] = [];
    const items = order.items || [{ name: "Demo Product Line", qty: 2, price: 500 }];

    if (strategy === "single_source" || items.length <= 1) {
      allocations.push({
        sourceWarehouseId: "wh_mumbai_01",
        warehouseName: "West Central Warehouse - Mumbai",
        items: items.map(i => ({
          sku: "LAJO-PROD-SKU",
          name: i.name,
          quantity: i.qty,
          estimatedShipmentDays: 2
        }))
      });
    } else {
      // Split allocation simulation
      const mid = Math.ceil(items.length / 2);
      allocations.push({
        sourceWarehouseId: "wh_mumbai_01",
        warehouseName: "West Central Warehouse - Mumbai",
        items: items.slice(0, mid).map(i => ({
          sku: "LAJO-PROD-MUM",
          name: i.name,
          quantity: i.qty,
          estimatedShipmentDays: 2
        }))
      });
      allocations.push({
        sourceWarehouseId: "wh_delhi_02",
        warehouseName: "North Hub Distribution - Delhi",
        items: items.slice(mid).map(i => ({
          sku: "LAJO-PROD-DEL",
          name: i.name,
          quantity: i.qty,
          estimatedShipmentDays: 3
        }))
      });
    }

    const plan: FulfillmentPlan = {
      orderId: order.id,
      planId: `plan_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      strategy,
      isSplitRequired: allocations.length > 1,
      allocations
    };

    plans.push(plan);
    this.saveFulfillmentPlans(plans);

    this.pushOutboxEvent("OrderSplit", {
      originalOrderId: order.id,
      subOrderIds: allocations.map((_, idx) => `${order.id}-split-${idx + 1}`),
      splitReason: `Sourcing optimization split (${strategy})`
    });

    return plan;
  }

  /**
   * Generate Shipment Package
   */
  public executeShipmentPackages(order: DemoOrder, plan: FulfillmentPlan): ShipmentPackage[] {
    const packages = this.getShipmentPackages();
    const newPackages: ShipmentPackage[] = plan.allocations.map((alloc, index) => {
      const trackingCode = `TRA-${Math.floor(100000 + Math.random() * 900000)}`;
      return {
        id: `pkg_${Date.now()}_${index}`,
        orderId: order.id,
        orderNumber: order.id.slice(0, 8).toUpperCase(),
        warehouseId: alloc.sourceWarehouseId,
        warehouseName: alloc.warehouseName,
        packageNumber: `PKG-2026-${Math.floor(10000 + Math.random() * 90000)}`,
        status: "picking",
        carrierName: index === 0 ? "Delhivery Logistics" : "BlueDart Air",
        trackingCode,
        weightKg: alloc.items.reduce((acc, c) => acc + c.quantity, 0) * 0.45,
        items: alloc.items.map(i => ({ sku: i.sku, name: i.name, qtyPackaged: i.quantity }))
      };
    });

    this.saveShipmentPackages([...packages, ...newPackages]);
    return newPackages;
  }

  /**
   * Price Drift Guard validation helper
   */
  public checkPriceDrift(order: DemoOrder, products: Product[]): { hasDrift: boolean; computedTotal: number; differencePercent: number } {
    let expectedTotal = 0;
    if (!order.items) {
      return { hasDrift: false, computedTotal: order.total, differencePercent: 0 };
    }

    order.items.forEach(line => {
      // Find matching item in catalog
      const match = products.find(p => p.name === line.name);
      const catalogPrice = match ? match.price : line.price;
      expectedTotal += line.qty * catalogPrice;
    });

    const diff = Math.abs(order.total - expectedTotal);
    const differencePercent = order.total > 0 ? (diff / order.total) * 100 : 0;

    return {
      hasDrift: differencePercent > 0.5, // 0.5% tolerance threshold
      computedTotal: expectedTotal,
      differencePercent
    };
  }

  // --- Outbox & Eventing ---

  private pushOutboxEvent(eventType: string, payload: any): OutboxMessage {
    const outbox = this.getOutbox();
    const newEvent: OutboxMessage = {
      id: `evt_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      tenantId: this.tenantId,
      eventType,
      payload,
      status: "pending",
      retryCount: 0,
      createdAt: new Date().toISOString()
    };

    outbox.unshift(newEvent); // Add to beginning for newest first
    this.saveOutbox(outbox);

    // Process event asynchronously/immediately in background simulation
    setTimeout(() => {
      const liveOutbox = this.getOutbox();
      const match = liveOutbox.find(m => m.id === newEvent.id);
      if (match) {
        match.status = "processed";
        match.processedAt = new Date().toISOString();
        this.saveOutbox(liveOutbox);
      }
    }, 1500);

    return newEvent;
  }
}
