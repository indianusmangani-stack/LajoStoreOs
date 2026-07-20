/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface IDeliveryDomainEvent {
  eventId: string;
  eventName: string;
  occurredOn: string;
  tenantId: string;
}

export interface ShipmentCreatedEvent extends IDeliveryDomainEvent {
  eventName: "ShipmentCreated";
  shipmentId: string;
  orderId: string;
  fulfillmentStrategy: string;
  packageCount: number;
  totalWeight: number;
}

export interface PickupScheduledEvent extends IDeliveryDomainEvent {
  eventName: "PickupScheduled";
  pickupId: string;
  shipmentId?: string;
  courierName: string;
  pickupSlot: string;
  pickupType: "courier" | "store" | "vendor" | "return";
}

export interface ShipmentDispatchedEvent extends IDeliveryDomainEvent {
  eventName: "ShipmentDispatched";
  shipmentId: string;
  courierName: string;
  trackingCode: string;
  dispatchedAt: string;
}

export interface ShipmentInTransitEvent extends IDeliveryDomainEvent {
  eventName: "ShipmentInTransit";
  shipmentId: string;
  trackingCode: string;
  milestoneLocation: string;
  statusNotes?: string;
}

export interface ShipmentDeliveredEvent extends IDeliveryDomainEvent {
  eventName: "ShipmentDelivered";
  shipmentId: string;
  deliveredAt: string;
  receiverName?: string;
}

export interface ProofOfDeliveryCapturedEvent extends IDeliveryDomainEvent {
  eventName: "ProofOfDeliveryCaptured";
  shipmentId: string;
  podType: "otp" | "signature" | "photo" | "all";
  gpsCoordinates: string;
  verifiedAt: string;
}

export interface DeliveryFailedEvent extends IDeliveryDomainEvent {
  eventName: "DeliveryFailed";
  shipmentId: string;
  reasonCode: string;
  errorMessage: string;
  reattemptCount: number;
  isEscalated: boolean;
}

export interface ReturnPickupCompletedEvent extends IDeliveryDomainEvent {
  eventName: "ReturnPickupCompleted";
  returnPickupId: string;
  orderId: string;
  originalShipmentId?: string;
  conditionStatus: string;
}

export interface DeliveryCancelledEvent extends IDeliveryDomainEvent {
  eventName: "DeliveryCancelled";
  shipmentId: string;
  cancelledBy: string;
  reason: string;
}
