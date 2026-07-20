/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ICustomerDomainEvent {
  eventId: string;
  eventName: string;
  occurredOn: string;
  tenantId: string;
}

export interface CustomerCreatedEvent extends ICustomerDomainEvent {
  eventName: "CustomerCreated";
  identityId: string;
  mobileNumber: string;
  name: string;
  roles: string[];
}

export interface CustomerUpdatedEvent extends ICustomerDomainEvent {
  eventName: "CustomerUpdated";
  identityId: string;
  name: string;
  displayName?: string;
  email?: string;
}

export interface AddressAddedEvent extends ICustomerDomainEvent {
  eventName: "AddressAdded";
  addressId: string;
  identityId: string;
  type: string;
  pincode: string;
}

export interface AddressUpdatedEvent extends ICustomerDomainEvent {
  eventName: "AddressUpdated";
  addressId: string;
  identityId: string;
  type: string;
  pincode: string;
}

export interface CustomerActivatedEvent extends ICustomerDomainEvent {
  eventName: "CustomerActivated";
  identityId: string;
  notes?: string;
}

export interface CustomerSuspendedEvent extends ICustomerDomainEvent {
  eventName: "CustomerSuspended";
  identityId: string;
  reason: string;
}

export interface LoyaltyProfileCreatedEvent extends ICustomerDomainEvent {
  eventName: "LoyaltyProfileCreated";
  identityId: string;
  tier: string;
  initialPoints: number;
}

export interface ReferralRegisteredEvent extends ICustomerDomainEvent {
  eventName: "ReferralRegistered";
  identityId: string;
  referralCode: string;
}

export interface PreferenceUpdatedEvent extends ICustomerDomainEvent {
  eventName: "PreferenceUpdated";
  identityId: string;
  smsEnabled: boolean;
  emailEnabled: boolean;
  whatsAppEnabled: boolean;
}

export interface ConsentUpdatedEvent extends ICustomerDomainEvent {
  eventName: "ConsentUpdated";
  identityId: string;
  termsAccepted: boolean;
  privacyAccepted: boolean;
}
