/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ============================================================================
// DELIVERABLE #8: PLATFORM DOMAIN EVENTS
// ============================================================================

export type PlatformEventType =
  | "ConfigUpdated"
  | "FeatureFlagUpdated"
  | "ServiceZoneCreated"
  | "ServiceZoneStatusChanged"
  | "DocumentNumberGenerated"
  | "SchedulerJobCreated"
  | "SchedulerJobDispatched"
  | "SchedulerJobExecuted"
  | "SchedulerJobFailed"
  | "FileUploaded"
  | "FileDeleted"
  | "SecretRotated"
  | "WebhookSubscribed"
  | "WebhookDispatched"
  | "WebhookFailedToDeliver"
  | "NotificationQueued"
  | "NotificationDispatched"
  | "ApiKeyGenerated"
  | "ApiKeyStatusChanged"
  | "LanguageChanged";

export interface IBasePlatformEvent {
  eventId: string;
  eventType: PlatformEventType;
  tenantId: string;
  timestamp: string;
  userId?: string;
}

export interface ConfigUpdatedEvent extends IBasePlatformEvent {
  eventType: "ConfigUpdated";
  data: {
    configKey: string;
    groupName: string;
    newValue: any;
  };
}

export interface FeatureFlagUpdatedEvent extends IBasePlatformEvent {
  eventType: "FeatureFlagUpdated";
  data: {
    flagKey: string;
    isEnabled: boolean;
    rolloutPercentage: number;
  };
}

export interface ServiceZoneCreatedEvent extends IBasePlatformEvent {
  eventType: "ServiceZoneCreated";
  data: {
    zoneId: string;
    code: string;
    type: "pincode" | "radius";
  };
}

export interface ServiceZoneStatusChangedEvent extends IBasePlatformEvent {
  eventType: "ServiceZoneStatusChanged";
  data: {
    zoneId: string;
    isActive: boolean;
  };
}

export interface DocumentNumberGeneratedEvent extends IBasePlatformEvent {
  eventType: "DocumentNumberGenerated";
  data: {
    documentType: string;
    documentNumber: string;
    currentValue: number;
  };
}

export interface SchedulerJobCreatedEvent extends IBasePlatformEvent {
  eventType: "SchedulerJobCreated";
  data: {
    jobId: string;
    jobName: string;
    queueName: string;
    runAfter: string;
  };
}

export interface SchedulerJobDispatchedEvent extends IBasePlatformEvent {
  eventType: "SchedulerJobDispatched";
  data: {
    jobId: string;
    queueName: string;
    dispatchedAt: string;
  };
}

export interface SchedulerJobExecutedEvent extends IBasePlatformEvent {
  eventType: "SchedulerJobExecuted";
  data: {
    jobId: string;
    jobName: string;
    durationMs: number;
    status: "completed" | "failed";
  };
}

export interface FileUploadedEvent extends IBasePlatformEvent {
  eventType: "FileUploaded";
  data: {
    fileKey: string;
    fileName: string;
    fileUrl: string;
    mimeType: string;
  };
}

export interface SecretRotatedEvent extends IBasePlatformEvent {
  eventType: "SecretRotated";
  data: {
    secretKey: string;
    rotatedAt: string;
  };
}

export interface WebhookDispatchedEvent extends IBasePlatformEvent {
  eventType: "WebhookDispatched";
  data: {
    subscriptionId: string;
    endpointUrl: string;
    triggeredEvent: string;
    httpStatusCode: number;
    durationMs: number;
  };
}

export type PlatformDomainEvent =
  | ConfigUpdatedEvent
  | FeatureFlagUpdatedEvent
  | ServiceZoneCreatedEvent
  | ServiceZoneStatusChangedEvent
  | DocumentNumberGeneratedEvent
  | SchedulerJobCreatedEvent
  | SchedulerJobDispatchedEvent
  | SchedulerJobExecutedEvent
  | FileUploadedEvent
  | SecretRotatedEvent
  | WebhookDispatchedEvent;
