/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface IVendorDomainEvent {
  eventId: string;
  eventName: string;
  occurredOn: string;
  tenantId: string;
}

export interface VendorRegisteredEvent extends IVendorDomainEvent {
  eventName: "VendorRegistered";
  vendorId: string;
  businessName: string;
  ownerName: string;
  mobile: string;
}

export interface VendorSubmittedEvent extends IVendorDomainEvent {
  eventName: "VendorSubmitted";
  vendorId: string;
  businessName: string;
  submittedAt: string;
}

export interface VendorApprovedEvent extends IVendorDomainEvent {
  eventName: "VendorApproved";
  vendorId: string;
  approvedBy: string;
  approvedAt: string;
}

export interface VendorRejectedEvent extends IVendorDomainEvent {
  eventName: "VendorRejected";
  vendorId: string;
  rejectedBy: string;
  reason: string;
}

export interface VendorSuspendedEvent extends IVendorDomainEvent {
  eventName: "VendorSuspended";
  vendorId: string;
  suspendedBy: string;
  reason: string;
}

export interface VendorActivatedEvent extends IVendorDomainEvent {
  eventName: "VendorActivated";
  vendorId: string;
  activatedBy: string;
}

export interface VendorDocumentVerifiedEvent extends IVendorDomainEvent {
  eventName: "VendorDocumentVerified";
  vendorId: string;
  documentId: string;
  documentType: string;
  status: "Verified" | "Rejected";
  verifiedBy: string;
}

export interface VendorProfileUpdatedEvent extends IVendorDomainEvent {
  eventName: "VendorProfileUpdated";
  vendorId: string;
  businessName: string;
  updatedFields: string[];
}

export interface VendorBranchAddedEvent extends IVendorDomainEvent {
  eventName: "VendorBranchAdded";
  vendorId: string;
  branchId: string;
  branchName: string;
}
export type VendorDomainEvent =
  | VendorRegisteredEvent
  | VendorSubmittedEvent
  | VendorApprovedEvent
  | VendorRejectedEvent
  | VendorSuspendedEvent
  | VendorActivatedEvent
  | VendorDocumentVerifiedEvent
  | VendorProfileUpdatedEvent
  | VendorBranchAddedEvent;
