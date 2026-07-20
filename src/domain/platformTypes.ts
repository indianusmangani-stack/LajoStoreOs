/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ============================================================================
// DELIVERABLE #1: PLATFORM DOMAIN ARCHITECTURE (OVERVIEW)
// ============================================================================
/**
 * Lajo Store OS Platform Services Architecture
 * -------------------------------------------
 * A highly decoupled, distributed, multi-tenant infrastructure foundation.
 * These platform services provide common reusable capabilities across the entire
 * Lajo Store OS ecosystem, completely isolated from any specific commerce business logic.
 *
 *                                  [ CUSTOMER & MERCHANT UI ]
 *                                              │
 *                                              ▼
 *                              ┌───────────────────────────────┐
 *                              │          API GATEWAY          │
 *                              │ (Rate Limiting, JWT Auth, Keys)│
 *                              └───────────────┬───────────────┘
 *                                              │
 *                                              ▼
 *     ┌─────────────────────────────────────────────────────────────────────────┐
 *     │                           PLATFORM SDK ENTRY                            │
 *     └─┬──────────────┬──────────────┬──────────────┬────────────┬───────────┬─┘
 *       │              │              │              │            │           │
 *       ▼              ▼              ▼              ▼            ▼           ▼
 *   ┌───────┐      ┌───────┐      ┌───────┐      ┌───────┐    ┌───────┐   ┌───────┐
 *   │  GEO  │      │ ZONE  │      │ SEARCH│      │ FILE  │    │  JOB  │   │WEBHOOK│
 *   │SERVICES│     │RULES  │      │ INDEX │      │ STORAGE│   │ QUEUE │   │  HUB  │
 *   └───────┘      └───────┘      └───────┘      └───────┘    └───────┘   └───────┘
 *       │              │              │              │            │           │
 *       ▼              ▼              ▼              ▼            ▼           ▼
 *  [Maps Plugin]  [GIS Index]   [Elastic/OS]    [S3/R2/Local]  [Scheduler] [Signing]
 *
 *     ┌─────────────────────────────────────────────────────────────────────────┐
 *     │                         PLATFORM EVENT BUS                              │
 *     │         (In-Memory/Kafka/RabbitMQ Adapter with Outbox Replay)          │
 *     └─────────────────────────────────────────────────────────────────────────┘
 */

// ============================================================================
// DELIVERABLE #2: FOLDER STRUCTURE
// ============================================================================
export const PLATFORM_FOLDER_STRUCTURE = `
/src
  /domain
    - platformTypes.ts        // Core Types, Schema, API Contracts, Permission Matrix, Strategies
    - platformEvents.ts       // Platform Event Bus Schemas (Pub/Sub typed contracts)
  /application
    - platformSdk.ts          // Unified Platform SDK Entry (comprising Geo, Zone, Search, etc.)
  /components
    - PlatformServicesManager.tsx // Comprehensive Administrative UI Console
`;

// ============================================================================
// DELIVERABLE #3: POSTGRESQL SCHEMA (DDL)
// ============================================================================
export const POSTGRES_PLATFORM_SCHEMA_DDL = `
-- Create Schema
CREATE SCHEMA IF NOT EXISTS lajo_platform;

-- 1. Service Zones Table
CREATE TABLE lajo_platform.service_zones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(50) NOT NULL,
    type VARCHAR(30) NOT NULL DEFAULT 'pincode', -- 'pincode', 'radius', 'polygon'
    pincodes TEXT[], -- Array of covered pincodes
    center_latitude DECIMAL(10, 8),
    center_longitude DECIMAL(11, 8),
    radius_meters DECIMAL(12, 2),
    polygon_coordinates JSONB, -- GeoJSON MultiPolygon coordinates
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_zones_tenant_code ON lajo_platform.service_zones(tenant_id, code);

-- 2. Document Number Sequences
CREATE TABLE lajo_platform.document_sequences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL,
    document_type VARCHAR(50) NOT NULL, -- 'SO', 'PO', 'INV', 'GRN', 'RMA', 'PAY', 'SHIP'
    prefix VARCHAR(20),
    suffix VARCHAR(20),
    padding_length INT NOT NULL DEFAULT 6,
    current_value BIGINT NOT NULL DEFAULT 0,
    reset_rule VARCHAR(30) NOT NULL DEFAULT 'NEVER', -- 'DAILY', 'MONTHLY', 'ANNUALLY', 'NEVER'
    fiscal_year VARCHAR(10),
    last_reset_at TIMESTAMP WITH TIME ZONE,
    optimistic_version INT NOT NULL DEFAULT 1,
    PRIMARY KEY (id),
    UNIQUE (tenant_id, document_type, fiscal_year)
);

-- 3. Global System Configurations
CREATE TABLE lajo_platform.global_configurations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL,
    config_key VARCHAR(100) NOT NULL,
    config_value JSONB NOT NULL,
    group_name VARCHAR(50) NOT NULL DEFAULT 'general', -- 'general', 'localization', 'branding', 'policies'
    is_encrypted BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (tenant_id, config_key)
);

-- 4. Feature Flags Table
CREATE TABLE lajo_platform.feature_flags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL,
    flag_key VARCHAR(100) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    is_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    rollout_percentage INT NOT NULL DEFAULT 100, -- Gradual rollout
    rules JSONB NOT NULL DEFAULT '[]'::jsonb, -- Custom target rules (e.g. roles, branches, tenants)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (tenant_id, flag_key)
);

-- 5. Scheduler Jobs (Cron & Queue Engine)
CREATE TABLE lajo_platform.scheduler_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL,
    job_name VARCHAR(100) NOT NULL,
    queue_name VARCHAR(50) NOT NULL DEFAULT 'default', -- 'email', 'sms', 'sync', 'report'
    job_type VARCHAR(30) NOT NULL, -- 'cron', 'one_time', 'delayed'
    cron_expression VARCHAR(100),
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    status VARCHAR(30) NOT NULL DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'failed', 'retrying'
    priority INT NOT NULL DEFAULT 0, -- Higher integer means higher priority
    max_retries INT NOT NULL DEFAULT 3,
    attempts_made INT NOT NULL DEFAULT 0,
    run_after TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_run_at TIMESTAMP WITH TIME ZONE,
    error_log TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_jobs_status_run ON lajo_platform.scheduler_jobs(status, run_after);

-- 6. Templates Repository
CREATE TABLE lajo_platform.templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL,
    template_code VARCHAR(100) NOT NULL,
    name VARCHAR(100) NOT NULL,
    channel VARCHAR(30) NOT NULL, -- 'EMAIL', 'SMS', 'WHATSAPP', 'PUSH', 'INVOICE', 'LABEL'
    subject_template VARCHAR(256),
    body_template TEXT NOT NULL,
    locale VARCHAR(10) NOT NULL DEFAULT 'en',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (tenant_id, template_code, locale)
);

-- 7. Media & File Registries
CREATE TABLE lajo_platform.file_registries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL,
    file_key VARCHAR(256) NOT NULL,
    file_name VARCHAR(256) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    storage_provider VARCHAR(50) NOT NULL DEFAULT 'local', -- 's3', 'r2', 'minio', 'local'
    file_url VARCHAR(512) NOT NULL,
    is_public BOOLEAN NOT NULL DEFAULT FALSE,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. Secret Vault Table (Encrypted Settings)
CREATE TABLE lajo_platform.secret_vault (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL,
    secret_key VARCHAR(100) NOT NULL,
    encrypted_value TEXT NOT NULL,
    decryption_iv VARCHAR(64) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_rotated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (tenant_id, secret_key)
);

-- 9. Outgoing Webhooks Hub Table
CREATE TABLE lajo_platform.webhook_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL,
    endpoint_url VARCHAR(512) NOT NULL,
    event_topics TEXT[] NOT NULL, -- Array of subscribed event names (e.g. ['OrderCreated', 'ShipmentDispatched'])
    signing_secret VARCHAR(128) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. Webhook Delivery Logs
CREATE TABLE lajo_platform.webhook_delivery_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL,
    subscription_id UUID REFERENCES lajo_platform.webhook_subscriptions(id) ON DELETE CASCADE,
    event_topic VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL,
    http_status_code INT,
    response_body TEXT,
    attempt_number INT NOT NULL DEFAULT 1,
    status VARCHAR(30) NOT NULL, -- 'success', 'failed', 'retrying', 'dlq'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
`;

// ============================================================================
// DELIVERABLE #4: ENTITY RELATIONSHIP (ER) DIAGRAM
// ============================================================================
export const PLATFORM_ER_DIAGRAM = `
  +-------------------------+             +--------------------------+
  |      Service_Zones      |             |    Document_Sequences    |
  |-------------------------|             |--------------------------|
  | id (PK)                 |             | id (PK)                  |
  | tenant_id               |             | tenant_id                |
  | name                    |             | document_type            |
  | type ('pincode'/'radius')|            | current_value            |
  +-------------------------+             +--------------------------+

  +-------------------------+             +--------------------------+
  |    Webhook_Subscriptions| 1 --------* |  Webhook_Delivery_Logs   |
  |-------------------------|             |--------------------------|
  | id (PK)                 |             | id (PK)                  |
  | endpoint_url            |             | subscription_id (FK)     |
  | event_topics (TEXT[])   |             | status ('success'/'dlq') |
  +-------------------------+             +--------------------------+

  +-------------------------+             +--------------------------+
  |      Scheduler_Jobs     |             |       Secret_Vault       |
  |-------------------------|             |--------------------------|
  | id (PK)                 |             | id (PK)                  |
  | job_name                |             | secret_key               |
  | status ('pending'/'fail')|            | encrypted_value          |
  +-------------------------+             +--------------------------+
`;

// ============================================================================
// DELIVERABLE #5: REST API CONTRACTS (ROUTING INTERFACES)
// ============================================================================
export interface IPlatformRestAPI {
  // Service Zones API
  "POST /api/v1/platform/zones": {
    req: { name: string; code: string; type: "pincode" | "radius"; pincodes?: string[]; centerLatitude?: number; centerLongitude?: number; radiusMeters?: number };
    res: { success: boolean; zone: ServiceZoneEntity };
  };
  "GET /api/v1/platform/zones/check-coverage": {
    req: { pincode: string; latitude?: number; longitude?: number };
    res: { covered: boolean; matchedZones: ServiceZoneEntity[] };
  };

  // Document Generator API
  "POST /api/v1/platform/documents/next": {
    req: { documentType: string; prefix?: string; suffix?: string };
    res: { success: boolean; documentNumber: string };
  };

  // Configurations & Feature Flags API
  "GET /api/v1/platform/config/:key": {
    res: { success: boolean; key: string; value: any };
  };
  "POST /api/v1/platform/config": {
    req: { key: string; value: any; groupName: string };
    res: { success: boolean };
  };
  "GET /api/v1/platform/feature-flags/:key": {
    req: { userRole?: string; branchId?: string };
    res: { enabled: boolean; key: string };
  };

  // Webhooks Subscription API
  "POST /api/v1/platform/webhooks/subscribe": {
    req: { endpointUrl: string; eventTopics: string[] };
    res: { success: boolean; subscription: WebhookSubscriptionEntity };
  };
}

// ============================================================================
// DELIVERABLE #10: VALIDATION RULES (SCHEMA SCHEME FOR PARAMS)
// ============================================================================
export const PLATFORM_VALIDATION_RULES = {
  serviceZone: {
    name: "Required. Min length 3.",
    code: "Required. Max length 15. Regex pattern [A-Z0-9_]+",
    pincodes: "Required if type is pincode. Array of 6-digit standard numbers."
  },
  sequence: {
    paddingLength: "Range 4 to 12. Defaults to 6.",
    prefix: "Alpha-numeric and hyphens only."
  },
  job: {
    cronExpression: "Standard 5-field cron or valid alias (e.g. @daily).",
    priority: "Integer between -100 (low) and +100 (high)."
  },
  webhook: {
    endpointUrl: "Must be a valid HTTPS URI.",
    eventTopics: "Must be non-empty array of recognized platform domain events."
  }
};

// ============================================================================
// DELIVERABLE #11: PERMISSION MATRIX (ROLE-BASED ACCESS CONTROL)
// ============================================================================
export type PlatformRole = "Sys Admin" | "Tenant Admin" | "Developer" | "Logistics Lead" | "Store Associate";

export const PLATFORM_PERMISSION_MATRIX: Record<PlatformRole, string[]> = {
  "Sys Admin": [
    "platform:config:edit", "platform:zones:manage", "platform:sequences:manage",
    "platform:features:manage", "platform:secrets:manage", "platform:jobs:manage",
    "platform:webhooks:manage", "platform:templates:manage", "platform:files:manage"
  ],
  "Tenant Admin": [
    "platform:config:edit", "platform:zones:manage", "platform:sequences:manage",
    "platform:features:manage", "platform:templates:manage", "platform:files:manage"
  ],
  "Developer": [
    "platform:features:manage", "platform:jobs:manage", "platform:webhooks:manage",
    "platform:templates:manage", "platform:files:manage"
  ],
  "Logistics Lead": [
    "platform:zones:manage", "platform:templates:view", "platform:files:manage"
  ],
  "Store Associate": [
    "platform:templates:view", "platform:files:manage"
  ]
};

// ============================================================================
// DELIVERABLE #12: PLUGIN CONTRACTS (DOCK DEFINITIONS)
// ============================================================================

/**
 * Geo GIS Map Provider Plugin Contract
 */
export interface IGeoGisMapProviderPlugin {
  id: string;
  name: string;
  getCoordinatesFromAddress(address: string): Promise<{ lat: number; lng: number }>;
  calculateHaversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number;
  calculateRouteETA(startLat: number, startLng: number, endLat: number, endLng: number): Promise<{ distanceKm: number; etaMinutes: number }>;
}

/**
 * Cloud Object Storage Plugin Contract
 */
export interface IObjectStorageDriverPlugin {
  id: string;
  name: string;
  uploadFile(fileKey: string, fileBytes: Blob, isPublic: boolean): Promise<{ url: string }>;
  deleteFile(fileKey: string): Promise<boolean>;
}

/**
 * Text Search Engine Provider Plugin Contract
 */
export interface ISearchEngineProviderPlugin {
  id: string;
  name: string;
  indexDocument(index: string, id: string, body: Record<string, any>): Promise<boolean>;
  searchDocument(index: string, query: string): Promise<Array<{ id: string; score: number; source: any }>>;
}

// ============================================================================
// CORE ENTITY DATA INTERFACES
// ============================================================================

export interface ServiceZoneEntity {
  id: string;
  tenantId: string;
  name: string;
  code: string;
  type: "pincode" | "radius" | "polygon";
  pincodes?: string[];
  centerLatitude?: number;
  centerLongitude?: number;
  radiusMeters?: number;
  polygonCoordinates?: string; // GeoJSON Polygon coordinate coordinates
  isActive: boolean;
}

export interface NotificationQueueEntity {
  id: string;
  tenantId: string;
  channel: "EMAIL" | "SMS" | "WHATSAPP" | "PUSH" | "IN_APP";
  recipient: string;
  templateCode: string;
  subject?: string;
  body: string;
  status: "queued" | "sending" | "sent" | "failed";
  attempts: number;
  scheduledAt: string;
  createdAt: string;
  error?: string;
}

export interface ApiKeyEntity {
  id: string;
  name: string;
  keyString: string;
  rateLimitRpm: number;
  isActive: boolean;
  createdAt: string;
}

export interface ApiLogEntity {
  id: string;
  timestamp: string;
  apiKeyName: string;
  endpoint: string;
  statusCode: number;
  latencyMs: number;
}

export interface DocumentSequenceEntity {
  id: string;
  tenantId: string;
  documentType: string;
  prefix?: string;
  suffix?: string;
  paddingLength: number;
  currentValue: number;
  resetRule: "DAILY" | "MONTHLY" | "ANNUALLY" | "NEVER";
  fiscalYear: string;
  lastResetAt?: string;
}

export interface GlobalConfigEntity {
  id: string;
  tenantId: string;
  configKey: string;
  configValue: any;
  groupName: "general" | "localization" | "branding" | "policies";
  isEncrypted: boolean;
  updatedAt: string;
}

export interface FeatureFlagEntity {
  id: string;
  tenantId: string;
  flagKey: string;
  name: string;
  description: string;
  isEnabled: boolean;
  rolloutPercentage: number;
  rules: Array<{
    type: "role" | "tenant" | "custom";
    values: string[];
  }>;
}

export interface SchedulerJobEntity {
  id: string;
  tenantId: string;
  jobName: string;
  queueName: "default" | "email" | "sms" | "sync" | "report";
  jobType: "cron" | "one_time" | "delayed";
  cronExpression?: string;
  payload: any;
  status: "pending" | "processing" | "completed" | "failed" | "retrying";
  priority: number;
  maxRetries: number;
  attemptsMade: number;
  runAfter: string;
  lastRunAt?: string;
  errorLog?: string;
}

export interface TemplateEntity {
  id: string;
  tenantId: string;
  templateCode: string;
  name: string;
  channel: "EMAIL" | "SMS" | "WHATSAPP" | "PUSH" | "INVOICE" | "LABEL";
  subjectTemplate?: string;
  bodyTemplate: string;
  locale: string;
}

export interface FileRegistryEntity {
  id: string;
  tenantId: string;
  fileKey: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  storageProvider: "s3" | "r2" | "minio" | "local";
  fileUrl: string;
  isPublic: boolean;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface SecretVaultEntity {
  id: string;
  tenantId: string;
  secretKey: string;
  encryptedValue: string;
  decryptionIv: string;
  createdAt: string;
  lastRotatedAt: string;
}

export interface WebhookSubscriptionEntity {
  id: string;
  tenantId: string;
  endpointUrl: string;
  eventTopics: string[];
  signingSecret: string;
  isActive: boolean;
  createdAt: string;
}

export interface WebhookDeliveryLogEntity {
  id: string;
  tenantId: string;
  subscriptionId: string;
  eventTopic: string;
  payload: any;
  httpStatusCode?: number;
  responseBody?: string;
  attemptNumber: number;
  status: "success" | "failed" | "retrying" | "dlq";
  createdAt: string;
}

// ============================================================================
// DELIVERABLE #7: REPOSITORY INTERFACES
// ============================================================================
export interface IServiceZoneRepository {
  save(zone: ServiceZoneEntity): Promise<ServiceZoneEntity>;
  findById(id: string): Promise<ServiceZoneEntity | null>;
  queryAll(tenantId: string): Promise<ServiceZoneEntity[]>;
}

export interface IGlobalConfigRepository {
  save(config: GlobalConfigEntity): Promise<GlobalConfigEntity>;
  findByKey(tenantId: string, key: string): Promise<GlobalConfigEntity | null>;
}
