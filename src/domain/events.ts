/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface IOrderDomainEvent {
  eventId: string;
  eventName: string;
  occurredOn: string;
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
  reasonDescription: string;
}

export interface OrderHoldReleasedEvent extends IOrderDomainEvent {
  eventName: "OrderHoldReleased";
  orderId: string;
  holdId: string;
  holdType: string;
  releasedBy: string;
  notes: string;
}

export interface OrderShippedEvent extends IOrderDomainEvent {
  eventName: "OrderShipped";
  orderId: string;
  orderNumber: string;
  shipmentPackageId: string;
  trackingCode: string;
  carrierName: string;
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
  reason: string;
}

export interface OrderSplitEvent extends IOrderDomainEvent {
  eventName: "OrderSplit";
  originalOrderId: string;
  subOrderIds: string[];
  splitReason: string;
}

export interface OrderMergedEvent extends IOrderDomainEvent {
  eventName: "OrderMerged";
  mergedOrderIds: string[];
  newOrderId: string;
}

export interface QuoteCreatedEvent extends IOrderDomainEvent {
  eventName: "QuoteCreated";
  quoteId: string;
  quoteNumber: string;
  customerId: string;
  grandTotal: number;
}

export interface QuoteConvertedEvent extends IOrderDomainEvent {
  eventName: "QuoteConverted";
  quoteId: string;
  quoteNumber: string;
  orderId: string;
  orderNumber: string;
}

export interface RMASubmittedEvent extends IOrderDomainEvent {
  eventName: "RMASubmitted";
  rmaId: string;
  returnNumber: string;
  orderId: string;
  resolutionPreference: string;
}

export interface RMAReceivedEvent extends IOrderDomainEvent {
  eventName: "RMAReceived";
  rmaId: string;
  returnNumber: string;
  receivedItems: Array<{ sku: string; qty: number }>;
}

export interface RMACompletedEvent extends IOrderDomainEvent {
  eventName: "RMACompleted";
  rmaId: string;
  returnNumber: string;
  resolutionPreference: string;
  refundAmount: number;
}
