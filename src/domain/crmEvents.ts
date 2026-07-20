/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ICrmDomainEvent {
  eventId: string;
  eventName: string;
  occurredOn: string;
  tenantId: string;
}

export interface LeadCreatedEvent extends ICrmDomainEvent {
  eventName: "LeadCreated";
  leadId: string;
  name: string;
  source: string;
  priority: string;
}

export interface LeadQualifiedEvent extends ICrmDomainEvent {
  eventName: "LeadQualified";
  leadId: string;
  customerId: string; // The newly registered customer ID
}

export interface CustomerTaggedEvent extends ICrmDomainEvent {
  eventName: "CustomerTagged";
  customerId: string;
  tag: string;
  action: "Added" | "Removed";
}

export interface CustomerGroupChangedEvent extends ICrmDomainEvent {
  eventName: "CustomerGroupChanged";
  customerId: string;
  oldGroup?: string;
  newGroup: string;
}

export interface FollowUpScheduledEvent extends ICrmDomainEvent {
  eventName: "FollowUpScheduled";
  taskId: string;
  customerId?: string;
  leadId?: string;
  dueDate: string;
}

export interface CampaignCreatedEvent extends ICrmDomainEvent {
  eventName: "CampaignCreated";
  campaignId: string;
  name: string;
  channel: string;
}

export interface CampaignSentEvent extends ICrmDomainEvent {
  eventName: "CampaignSent";
  campaignId: string;
  sentAt: string;
  recipientCount: number;
}

export interface FeedbackReceivedEvent extends ICrmDomainEvent {
  eventName: "FeedbackReceived";
  feedbackId: string;
  customerId: string;
  rating: number;
  category: string;
}

export interface LoyaltyUpdatedEvent extends ICrmDomainEvent {
  eventName: "LoyaltyUpdated";
  customerId: string;
  pointsDelta: number;
  newBalance: number;
  reason: string;
}
