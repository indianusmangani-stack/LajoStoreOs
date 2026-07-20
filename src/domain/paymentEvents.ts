/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface IPaymentDomainEvent {
  eventId: string;
  eventName: string;
  occurredOn: string;
  tenantId: string;
}

export interface PaymentIntentCreatedEvent extends IPaymentDomainEvent {
  eventName: "PaymentIntentCreated";
  intentId: string;
  orderId: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  gatewayName: string;
}

export interface PaymentAuthorizedEvent extends IPaymentDomainEvent {
  eventName: "PaymentAuthorized";
  intentId: string;
  orderId: string;
  amount: number;
  gatewayName: string;
}

export interface PaymentCapturedEvent extends IPaymentDomainEvent {
  eventName: "PaymentCaptured";
  intentId: string;
  orderId: string;
  amount: number;
  gatewayName: string;
  transactionReference: string;
}

export interface PaymentFailedEvent extends IPaymentDomainEvent {
  eventName: "PaymentFailed";
  intentId: string;
  orderId: string;
  errorCode: string;
  errorMessage: string;
}

export interface RefundInitiatedEvent extends IPaymentDomainEvent {
  eventName: "RefundInitiated";
  refundClaimId: string;
  intentId: string;
  refundAmount: number;
  currency: string;
  refundDestination: string;
}

export interface RefundCompletedEvent extends IPaymentDomainEvent {
  eventName: "RefundCompleted";
  refundClaimId: string;
  intentId: string;
  refundAmount: number;
  refundReference: string;
}

export interface WalletCreditedEvent extends IPaymentDomainEvent {
  eventName: "WalletCredited";
  walletId: string;
  ownerId: string;
  walletType: string;
  amount: number;
  newBalance: number;
  reason: string;
}

export interface WalletDebitedEvent extends IPaymentDomainEvent {
  eventName: "WalletDebited";
  walletId: string;
  ownerId: string;
  walletType: string;
  amount: number;
  newBalance: number;
  reason: string;
}

export interface SettlementCompletedEvent extends IPaymentDomainEvent {
  eventName: "SettlementCompleted";
  batchId: string;
  destinationEntityId: string;
  settlementType: string;
  amountTotal: number;
  currency: string;
  transactionReference: string;
}

export interface ReconciliationCompletedEvent extends IPaymentDomainEvent {
  eventName: "ReconciliationCompleted";
  auditId: string;
  gatewayName: string;
  totalRecords: number;
  mismatchesCount: number;
  status: string;
}
