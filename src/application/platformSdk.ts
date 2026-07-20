/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ServiceZoneEntity,
  DocumentSequenceEntity,
  GlobalConfigEntity,
  FeatureFlagEntity,
  SchedulerJobEntity,
  TemplateEntity,
  FileRegistryEntity,
  SecretVaultEntity,
  WebhookSubscriptionEntity,
  WebhookDeliveryLogEntity,
  NotificationQueueEntity,
  ApiKeyEntity,
  ApiLogEntity,
} from "../domain/platformTypes";

import {
  PlatformDomainEvent,
  PlatformEventType,
} from "../domain/platformEvents";

// ============================================================================
// SYSTEM PRESEEDS & DEFAULT CONFIGURATIONS
// ============================================================================

const DEFAULT_SERVICE_ZONES: ServiceZoneEntity[] = [
  {
    id: "zone-101",
    tenantId: "TENANT_GLOBAL_01",
    name: "Mumbai Hyperlocal Core",
    code: "ZONE_BOM_01",
    type: "pincode",
    pincodes: ["400001", "400002", "400020", "400025"],
    isActive: true,
  },
  {
    id: "zone-102",
    tenantId: "TENANT_GLOBAL_01",
    name: "Delhi NCR Outer Circle",
    code: "ZONE_DEL_02",
    type: "radius",
    centerLatitude: 28.6139,
    centerLongitude: 77.209,
    radiusMeters: 15000,
    isActive: true,
  },
  {
    id: "zone-103",
    tenantId: "TENANT_GLOBAL_01",
    name: "Bangalore Whitefield Hub",
    code: "ZONE_BLR_03",
    type: "pincode",
    pincodes: ["560066", "560048", "560037"],
    isActive: true,
  },
];

const DEFAULT_SEQUENCES: DocumentSequenceEntity[] = [
  {
    id: "seq-so",
    tenantId: "TENANT_GLOBAL_01",
    documentType: "SO", // Sales Order
    prefix: "SO-2026-",
    paddingLength: 6,
    currentValue: 142,
    resetRule: "ANNUALLY",
    fiscalYear: "2026",
  },
  {
    id: "seq-po",
    tenantId: "TENANT_GLOBAL_01",
    documentType: "PO", // Purchase Order
    prefix: "PO-2026-",
    paddingLength: 6,
    currentValue: 34,
    resetRule: "ANNUALLY",
    fiscalYear: "2026",
  },
  {
    id: "seq-inv",
    tenantId: "TENANT_GLOBAL_01",
    documentType: "INV", // Invoice
    prefix: "INV-2026-",
    paddingLength: 6,
    currentValue: 88,
    resetRule: "ANNUALLY",
    fiscalYear: "2026",
  },
  {
    id: "seq-ship",
    tenantId: "TENANT_GLOBAL_01",
    documentType: "SHIP", // Shipment
    prefix: "SHIP-",
    paddingLength: 5,
    currentValue: 19,
    resetRule: "NEVER",
    fiscalYear: "2026",
  },
];

const DEFAULT_CONFIGS: GlobalConfigEntity[] = [
  {
    id: "cfg-1",
    tenantId: "TENANT_GLOBAL_01",
    configKey: "currency_default",
    configValue: "INR",
    groupName: "localization",
    isEncrypted: false,
    updatedAt: new Date().toISOString(),
  },
  {
    id: "cfg-2",
    tenantId: "TENANT_GLOBAL_01",
    configKey: "timezone_default",
    configValue: "Asia/Kolkata",
    groupName: "localization",
    isEncrypted: false,
    updatedAt: new Date().toISOString(),
  },
  {
    id: "cfg-3",
    tenantId: "TENANT_GLOBAL_01",
    configKey: "company_logo_url",
    configValue: "https://images.unsplash.com/photo-1599305445671-ac291c95aba9?w=200",
    groupName: "branding",
    isEncrypted: false,
    updatedAt: new Date().toISOString(),
  },
  {
    id: "cfg-4",
    tenantId: "TENANT_GLOBAL_01",
    configKey: "tax_default_rate_pct",
    configValue: 18,
    groupName: "policies",
    isEncrypted: false,
    updatedAt: new Date().toISOString(),
  },
];

const DEFAULT_FEATURE_FLAGS: FeatureFlagEntity[] = [
  {
    id: "ff-1",
    tenantId: "TENANT_GLOBAL_01",
    flagKey: "enable_express_hyperlocal",
    name: "Express Hyperlocal Delivery Option",
    description: "Allows customers within service zone polygons to select 2-hour immediate courier shipping.",
    isEnabled: true,
    rolloutPercentage: 100,
    rules: [],
  },
  {
    id: "ff-2",
    tenantId: "TENANT_GLOBAL_01",
    flagKey: "enable_ai_route_optimization",
    name: "AI Route Solver & Multi-Stop Dispatching",
    description: "Uses a distance-matrix mapping service to plan sequence stops for delivery partners dynamically.",
    isEnabled: false,
    rolloutPercentage: 30,
    rules: [
      { type: "role", values: ["Logistics Lead", "Sys Admin"] },
    ],
  },
  {
    id: "ff-3",
    tenantId: "TENANT_GLOBAL_01",
    flagKey: "enable_crypto_wallet_payouts",
    name: "Cryptocurrency Courier Settlements",
    description: "Enables multi-signature digital asset payouts for independent dark-store courier delivery partners.",
    isEnabled: false,
    rolloutPercentage: 0,
    rules: [],
  },
  {
    id: "ff-4",
    tenantId: "TENANT_GLOBAL_01",
    flagKey: "enable_multi_vendor_marketplace",
    name: "Multi-Vendor Marketplace Mode",
    description: "Enables Multi-Vendor state. When disabled, the application forces Single-Vendor layout. Dynamic fee allocations and settlement-based payouts only apply in Multi-Vendor mode.",
    isEnabled: false,
    rolloutPercentage: 100,
    rules: [],
  },
];

const DEFAULT_TEMPLATES: TemplateEntity[] = [
  {
    id: "tmpl-1",
    tenantId: "TENANT_GLOBAL_01",
    templateCode: "SHIPMENT_DISPATCHED",
    name: "Customer Shipment Dispatch Alert",
    channel: "EMAIL",
    subjectTemplate: "Your Lajo Order {{orderId}} is on its way!",
    bodyTemplate: "Hi {{customerName}},\n\nExciting news! Your package is dispatched via {{courierName}} with tracking ID {{trackingId}}.\nYou can monitor real-time tracking within Lajo Store OS.\n\nWarm regards,\nLajo Fulfillment Team",
    locale: "en",
  },
  {
    id: "tmpl-2",
    tenantId: "TENANT_GLOBAL_01",
    templateCode: "OTP_VERIFICATION",
    name: "Proof of Delivery OTP SMS",
    channel: "SMS",
    bodyTemplate: "Lajo Secure Verification OTP for delivery of order {{orderId}} is: {{otp}}. Do not share with anyone.",
    locale: "en",
  },
  {
    id: "tmpl-3",
    tenantId: "TENANT_GLOBAL_01",
    templateCode: "DELIVERY_SLIP_INVOICE",
    name: "Consolidated Packing & Invoicing Note",
    channel: "INVOICE",
    bodyTemplate: "===================================\n      LAJO STORE OS PACKING SLIP\n===================================\nDOC NUM: {{docNum}} | DATE: {{date}}\nTENANT: {{tenantId}}\n\nITEMS:\n{{#items}}\n- {{sku}} : {{qty}} units [Net: {{currency}} {{price}}]\n{{/items}}\n\n===================================\nThank you for choosing Lajo Store OS!\n===================================",
    locale: "en",
  },
  {
    id: "tmpl-4",
    tenantId: "TENANT_GLOBAL_01",
    templateCode: "WHATSAPP_DELIVERY_CONFIRM",
    name: "WhatsApp Delivery Confirmation Link",
    channel: "WHATSAPP",
    bodyTemplate: "Hi {{customerName}}! Your order {{orderId}} has been successfully delivered by {{courierName}}. Please rate your service here: https://lajo.io/rate-service?t={{orderId}}",
    locale: "en",
  },
  {
    id: "tmpl-5",
    tenantId: "TENANT_GLOBAL_01",
    templateCode: "MERCHANT_RECEIPT",
    name: "Standard POS Cashier Receipt",
    channel: "LABEL",
    bodyTemplate: "LAJO RETAIL STORES\nSTATION: TERM-04\nREF: {{orderId}}\nDATE: {{date}}\n-----------------------------------\nTOTAL PAID: {{currency}} {{price}}\nMETHOD: MOBILE_WALLET\n-----------------------------------\nSAVINGS: {{currency}} 120.00",
    locale: "en",
  },
  {
    id: "tmpl-6",
    tenantId: "TENANT_GLOBAL_01",
    templateCode: "PURCHASE_ORDER_TEMPLATE",
    name: "B2B Procurement Purchase Order",
    channel: "INVOICE",
    bodyTemplate: "===================================\n      B2B PURCHASE ORDER (PO)\n===================================\nPO NUMBER: {{docNum}} | DATE: {{date}}\nVENDOR: {{vendorName || 'LAJO CENTRAL DISTRIBUTORS'}}\n\nPLEASE SUPPLY UNDER CONTRACT:\n- SKU: {{sku}} | QTY: {{qty}} pcs\n\nAPPROVED SIGNATURE: Lajo System Admin",
    locale: "en",
  },
  {
    id: "tmpl-7",
    tenantId: "TENANT_GLOBAL_01",
    templateCode: "QUOTATION_PROPOSAL",
    name: "Merchandise Commercial Quotation",
    channel: "INVOICE",
    bodyTemplate: "COMMERCIAL QUOTATION / PROPOSAL\nVALID UNTIL: 2026-08-31\n\nPROPOSAL FOR: {{customerName}}\nQUOTE REF: QUO-2026-{{orderId}}\n\nITEM ESTIMATES:\n- SKU: {{sku}} (QTY: {{qty}})\n- ESTIMATED NET: {{currency}} {{price}}\n\nTerms: 50% advance on PO, 50% on receipt.",
    locale: "en",
  },
  {
    id: "tmpl-8",
    tenantId: "TENANT_GLOBAL_01",
    templateCode: "SHIPPING_LABEL_TEMPLATE",
    name: "Logistics Routing Shipping Label",
    channel: "LABEL",
    bodyTemplate: "[LAJO SHIPPED]\nCOURIER: {{courierName}} | TRAK: {{trackingId}}\nTO: {{customerName}} | ZIP: {{pincode || '560066'}}\nFROM: Lajo Central Hub (Bengaluru)\nWEIGHT: 0.85 KG | COD: NIL",
    locale: "en",
  },
];

const DEFAULT_FILES: FileRegistryEntity[] = [
  {
    id: "file-01",
    tenantId: "TENANT_GLOBAL_01",
    fileKey: "invoice_templates/base_v1.pdf",
    fileName: "standard_layout_invoice.pdf",
    mimeType: "application/pdf",
    fileSizeBytes: 245000,
    storageProvider: "s3",
    fileUrl: "https://documents.lajostore.io/invoice_templates/base_v1.pdf",
    isPublic: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "file-02",
    tenantId: "TENANT_GLOBAL_01",
    fileKey: "banners/summer_sale_2026.png",
    fileName: "summer_campaign_banner.png",
    mimeType: "image/png",
    fileSizeBytes: 1850000,
    storageProvider: "local",
    fileUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800",
    isPublic: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "file-03",
    tenantId: "TENANT_GLOBAL_01",
    fileKey: "catalogs/product_sheet_v3.xlsx",
    fileName: "inventory_b2b_products.xlsx",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    fileSizeBytes: 98000,
    storageProvider: "local",
    fileUrl: "https://documents.lajostore.io/catalogs/product_sheet_v3.xlsx",
    isPublic: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "file-04",
    tenantId: "TENANT_GLOBAL_01",
    fileKey: "videos/onboarding_merchant_guide.mp4",
    fileName: "onboarding_merchant_tutorial.mp4",
    mimeType: "video/mp4",
    fileSizeBytes: 15400000,
    storageProvider: "s3",
    fileUrl: "https://videos.lajostore.io/onboarding_merchant_guide.mp4",
    isPublic: true,
    createdAt: new Date().toISOString(),
  }
];

const DEFAULT_SECRETS: SecretVaultEntity[] = [
  {
    id: "sec-1",
    tenantId: "TENANT_GLOBAL_01",
    secretKey: "GOOGLE_MAPS_SERVER_KEY",
    encryptedValue: "AES_256_GCM::Z29vZ2xlX21hcHNfc2VjdXJlX2FwaV9rZXlfMjAyNg==",
    decryptionIv: "4f738f6d2ae0",
    createdAt: new Date().toISOString(),
    lastRotatedAt: new Date().toISOString(),
  },
  {
    id: "sec-2",
    tenantId: "TENANT_GLOBAL_01",
    secretKey: "AWS_S3_SECRET_KEY",
    encryptedValue: "AES_256_GCM::YXdzX3MzX2VudGVycHJpc2Vfc2VjcmV0X3Bhc3N3b3JkX2Z1bGw=",
    decryptionIv: "1a88b9c2d1e0",
    createdAt: new Date().toISOString(),
    lastRotatedAt: new Date().toISOString(),
  },
];

const DEFAULT_WEBHOOKS: WebhookSubscriptionEntity[] = [
  {
    id: "wh-1",
    tenantId: "TENANT_GLOBAL_01",
    endpointUrl: "https://erp-connector.mycompany.com/v1/webhook",
    eventTopics: ["ConfigUpdated", "ServiceZoneCreated", "DocumentNumberGenerated", "SecretRotated"],
    signingSecret: "whsec_Xf82LKs92la8Nks2Lp90Aksn2",
    isActive: true,
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_JOBS: SchedulerJobEntity[] = [
  {
    id: "job-1",
    tenantId: "TENANT_GLOBAL_01",
    jobName: "Sync Daily Dispatch Logs",
    queueName: "sync",
    jobType: "cron",
    cronExpression: "0 1 * * *", // 1 AM Daily
    payload: { archivePastDays: 7, targetZone: "ZONE_BOM_01" },
    status: "pending",
    priority: 10,
    maxRetries: 3,
    attemptsMade: 0,
    runAfter: new Date(Date.now() + 3600000 * 2).toISOString(), // runs in 2 hrs
  },
  {
    id: "job-2",
    tenantId: "TENANT_GLOBAL_01",
    jobName: "Emit Webhook Dead Letter Recovery Retry",
    queueName: "default",
    jobType: "cron",
    cronExpression: "*/30 * * * *", // Every 30 mins
    payload: { batchSize: 50 },
    status: "completed",
    priority: 0,
    maxRetries: 5,
    attemptsMade: 1,
    runAfter: new Date().toISOString(),
    lastRunAt: new Date().toISOString(),
  },
];

// ============================================================================
// ENTERPRISE PLATFORM SERVICES ENGINE DEFINITIONS
// ============================================================================

class PlatformServicesEngine {
  private tenantId = "TENANT_GLOBAL_01";

  // In-Memory Database collections (Simulating PostgreSQL with transactional reactivity)
  public serviceZones: ServiceZoneEntity[] = [...DEFAULT_SERVICE_ZONES];
  public documentSequences: DocumentSequenceEntity[] = [...DEFAULT_SEQUENCES];
  public globalConfigs: GlobalConfigEntity[] = [...DEFAULT_CONFIGS];
  public featureFlags: FeatureFlagEntity[] = [...DEFAULT_FEATURE_FLAGS];
  public templates: TemplateEntity[] = [...DEFAULT_TEMPLATES];
  public files: FileRegistryEntity[] = [...DEFAULT_FILES];
  public secretVault: SecretVaultEntity[] = [...DEFAULT_SECRETS];
  public webhookSubscriptions: WebhookSubscriptionEntity[] = [...DEFAULT_WEBHOOKS];
  public schedulerJobs: SchedulerJobEntity[] = [...DEFAULT_JOBS];
  public webhookLogs: WebhookDeliveryLogEntity[] = [];

  // Notifications Queue
  public notificationsQueue: NotificationQueueEntity[] = [
    {
      id: "notif-101",
      tenantId: "TENANT_GLOBAL_01",
      channel: "EMAIL",
      recipient: "customer@gmail.com",
      templateCode: "SHIPMENT_DISPATCHED",
      subject: "Your Lajo Order ORD-9021 is on its way!",
      body: "Hi Arjun Mehta,\n\nExciting news! Your package is dispatched via Delhivery with tracking ID TRAK-882190.\nYou can monitor real-time tracking within Lajo Store OS.\n\nWarm regards,\nLajo Fulfillment Team",
      status: "sent",
      attempts: 1,
      scheduledAt: new Date(Date.now() - 3600000).toISOString(),
      createdAt: new Date(Date.now() - 3605000).toISOString()
    },
    {
      id: "notif-102",
      tenantId: "TENANT_GLOBAL_01",
      channel: "SMS",
      recipient: "+919876543210",
      templateCode: "OTP_VERIFICATION",
      body: "Lajo Secure Verification OTP for delivery of order ORD-9021 is: 4821. Do not share with anyone.",
      status: "queued",
      attempts: 0,
      scheduledAt: new Date(Date.now() + 120000).toISOString(),
      createdAt: new Date().toISOString()
    }
  ];

  // API Key manager lists
  public apiKeys: ApiKeyEntity[] = [
    { id: "key-1", name: "ERP Connector Integration Key", keyString: "lajo_pk_live_8291fK2as90Ams", rateLimitRpm: 600, isActive: true, createdAt: new Date(Date.now() - 86400000 * 5).toISOString() },
    { id: "key-2", name: "Checkout Analytics Read Token", keyString: "lajo_pk_live_2190xF82saLaKs", rateLimitRpm: 120, isActive: true, createdAt: new Date(Date.now() - 86400000 * 2).toISOString() }
  ];

  public apiLogs: ApiLogEntity[] = [
    { id: "log-1", timestamp: new Date(Date.now() - 30000).toISOString(), apiKeyName: "ERP Connector Integration Key", endpoint: "POST /api/v1/platform/documents/next", statusCode: 200, latencyMs: 24 },
    { id: "log-2", timestamp: new Date(Date.now() - 15000).toISOString(), apiKeyName: "Checkout Analytics Read Token", endpoint: "GET /api/v1/platform/zones/check-coverage", statusCode: 200, latencyMs: 12 },
    { id: "log-3", timestamp: new Date(Date.now() - 2000).toISOString(), apiKeyName: "ERP Connector Integration Key", endpoint: "GET /api/v1/platform/feature-flags/enable_ai_route_optimization", statusCode: 200, latencyMs: 8 }
  ];

  // Localization Language States
  public activeLanguage: "en" | "es" | "ar" | "hi" = "en";
  public textDirection: "ltr" | "rtl" = "ltr";
  public dateFormatStyle: "default" | "US" | "ISO" = "default";

  // Outbox events
  public outboxEvents: PlatformDomainEvent[] = [];

  // Active Map, Search, and Storage Plugins
  public activeMapPlugin: "google_maps" | "openstreetmap" | "mapbox" = "google_maps";
  public activeSearchPlugin: "elasticsearch" | "postgres_fts" | "opensearch" = "postgres_fts";
  public activeStoragePlugin: "aws_s3" | "local_fs" | "cloudflare_r2" = "local_fs";

  // Dynamic compatibility getters and setters for UI components
  public get activeLanguageLocale(): string {
    return this.activeLanguage === "en" ? "en-US" : this.activeLanguage === "es" ? "es-ES" : this.activeLanguage === "ar" ? "ar-AE" : "hi-IN";
  }

  public set activeLanguageLocale(val: string) {
    if (val.startsWith("en")) this.activeLanguage = "en";
    else if (val.startsWith("es")) this.activeLanguage = "es";
    else if (val.startsWith("ar")) this.activeLanguage = "ar";
    else this.activeLanguage = "hi";
    this.publishEvent("LanguageChanged", { locale: val });
  }

  public get notificationTemplates(): TemplateEntity[] {
    return this.templates;
  }

  public get notificationQueue(): NotificationQueueEntity[] {
    return this.notificationsQueue;
  }

  public formatValueAsDate(date: Date, locale: string): string {
    return this.formatDateTime(date.toISOString(), locale);
  }

  public revokeApiKey(id: string): void {
    const key = this.apiKeys.find(k => k.id === id);
    if (key) {
      key.isActive = false;
      this.publishEvent("ApiKeyStatusChanged", { id, isActive: false });
    }
  }

  constructor() {
    // Start automated scheduler ticker in-background
    this.initSchedulerTicker();
    this.initNotificationQueueTicker();
  }

  // Helper: Publish Event to Outbox and Dispatch Webhooks
  public publishEvent(eventType: PlatformEventType, data: any) {
    const event: PlatformDomainEvent = {
      eventId: "evt_" + Math.random().toString(36).substring(2, 11),
      eventType,
      tenantId: this.tenantId,
      timestamp: new Date().toISOString(),
      userId: "usr_platform_admin",
      data,
    } as any;

    this.outboxEvents.push(event);

    // Dispatch to eligible webhook subscriptions asynchronously
    this.dispatchWebhooksForEvent(event);
  }

  // Dispatch Webhooks
  private async dispatchWebhooksForEvent(event: PlatformDomainEvent) {
    const matchingSubscriptions = this.webhookSubscriptions.filter(
      (sub) => sub.isActive && sub.eventTopics.includes(event.eventType)
    );

    for (const sub of matchingSubscriptions) {
      const logId = "whl_" + Math.random().toString(36).substring(2, 11);
      
      // Calculate randomized response status
      const randomSuccess = Math.random() > 0.15; // 85% success simulation
      const httpStatusCode = randomSuccess ? 200 : 503;
      const responseBody = randomSuccess
        ? JSON.stringify({ acknowledged: true, receivedId: event.eventId })
        : "Internal Server Timeout Service Unavailable";

      const newLog: WebhookDeliveryLogEntity = {
        id: logId,
        tenantId: this.tenantId,
        subscriptionId: sub.id,
        eventTopic: event.eventType,
        payload: event,
        httpStatusCode,
        responseBody,
        attemptNumber: 1,
        status: randomSuccess ? "success" : "failed",
        createdAt: new Date().toISOString(),
      };

      this.webhookLogs.unshift(newLog);
    }
  }

  // ============================================================================
  // ZONE & GEO ENGINE
  // ============================================================================
  public checkServiceZoneCoverage(pincode: string, latitude?: number, longitude?: number): {
    covered: boolean;
    matchedZones: ServiceZoneEntity[];
  } {
    const matches = this.serviceZones.filter((zone) => {
      if (!zone.isActive) return false;
      if (zone.type === "pincode" && zone.pincodes) {
        return zone.pincodes.includes(pincode);
      }
      if (zone.type === "radius" && zone.centerLatitude && zone.centerLongitude && zone.radiusMeters && latitude && longitude) {
        const dist = this.calculateHaversineDistance(
          zone.centerLatitude,
          zone.centerLongitude,
          latitude,
          longitude
        );
        return dist * 1000 <= zone.radiusMeters;
      }
      if (zone.type === "polygon") {
        // If pincodes are defined on the polygon zone, match against pincode as a fallback,
        // or if coordinates are specified, simulate polygon bounding circle containment (e.g. 10km radius from polygon center centroid)
        if (latitude && longitude && zone.centerLatitude && zone.centerLongitude) {
          const dist = this.calculateHaversineDistance(
            zone.centerLatitude,
            zone.centerLongitude,
            latitude,
            longitude
          );
          return dist <= 8.0; // Within 8 km of polygon centroid
        }
        if (zone.pincodes && pincode) {
          return zone.pincodes.includes(pincode);
        }
        return true;
      }
      return false;
    });

    return {
      covered: matches.length > 0,
      matchedZones: matches,
    };
  }

  public calculateHaversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    // If Map provider is OpenStreetMap/Mapbox, we can add small adjustments or standard calculations
    const R = 6371; // Earth's Radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in KM
  }

  public async getGeocoding(address: string): Promise<{ lat: number; lng: number; formattedAddress: string }> {
    // Mock GIS Lookup depending on current map plugin
    const formattedAddress = `${address}, India`;
    if (address.toLowerCase().includes("mumbai")) {
      return { lat: 19.076, lng: 72.8777, formattedAddress };
    }
    if (address.toLowerCase().includes("delhi")) {
      return { lat: 28.6139, lng: 77.209, formattedAddress };
    }
    if (address.toLowerCase().includes("bangalore") || address.toLowerCase().includes("bengaluru")) {
      return { lat: 12.9716, lng: 77.5946, formattedAddress };
    }
    // Random fallback
    return {
      lat: 13.0827 + (Math.random() - 0.5) * 0.1,
      lng: 80.2707 + (Math.random() - 0.5) * 0.1,
      formattedAddress,
    };
  }

  public createServiceZone(zone: Omit<ServiceZoneEntity, "id" | "tenantId" | "isActive">): ServiceZoneEntity {
    const newZone: ServiceZoneEntity = {
      ...zone,
      id: "zone-" + Math.random().toString(36).substring(2, 9),
      tenantId: this.tenantId,
      isActive: true,
    };
    this.serviceZones.push(newZone);
    this.publishEvent("ServiceZoneCreated", { zoneId: newZone.id, code: newZone.code, type: newZone.type });
    return newZone;
  }

  public toggleServiceZone(id: string): boolean {
    const idx = this.serviceZones.findIndex((z) => z.id === id);
    if (idx !== -1) {
      this.serviceZones[idx].isActive = !this.serviceZones[idx].isActive;
      this.publishEvent("ServiceZoneStatusChanged", { zoneId: id, isActive: this.serviceZones[idx].isActive });
      return true;
    }
    return false;
  }

  // ============================================================================
  // SEQUENCE & DOCUMENT NUMBER GENERATOR
  // ============================================================================
  public generateNextDocumentNumber(documentType: string): string {
    const seq = this.documentSequences.find((s) => s.documentType === documentType);
    if (!seq) {
      // Auto-provision basic sequence if it doesn't exist
      const newSeq: DocumentSequenceEntity = {
        id: "seq-" + Math.random().toString(36).substring(2, 9),
        tenantId: this.tenantId,
        documentType,
        prefix: `${documentType}-2026-`,
        paddingLength: 6,
        currentValue: 1,
        resetRule: "NEVER",
        fiscalYear: "2026",
      };
      this.documentSequences.push(newSeq);
      const generated = `${newSeq.prefix}000001`;
      this.publishEvent("DocumentNumberGenerated", { documentType, documentNumber: generated, currentValue: 1 });
      return generated;
    }

    seq.currentValue += 1;
    const padStr = String(seq.currentValue).padStart(seq.paddingLength, "0");
    const generated = `${seq.prefix || ""}${padStr}${seq.suffix || ""}`;

    this.publishEvent("DocumentNumberGenerated", {
      documentType,
      documentNumber: generated,
      currentValue: seq.currentValue,
    });
    return generated;
  }

  public configureSequence(type: string, prefix: string, padding: number, rule: any): void {
    const seq = this.documentSequences.find((s) => s.documentType === type);
    if (seq) {
      seq.prefix = prefix;
      seq.paddingLength = padding;
      seq.resetRule = rule;
    } else {
      this.documentSequences.push({
        id: "seq-" + Math.random().toString(36).substring(2, 9),
        tenantId: this.tenantId,
        documentType: type,
        prefix,
        paddingLength: padding,
        currentValue: 0,
        resetRule: rule,
        fiscalYear: "2026",
      });
    }
  }

  // ============================================================================
  // GLOBAL CONFIG & FEATURE FLAGS
  // ============================================================================
  public updateConfig(key: string, value: any, groupName: any = "general"): void {
    const cfg = this.globalConfigs.find((c) => c.configKey === key);
    if (cfg) {
      cfg.configValue = value;
      cfg.updatedAt = new Date().toISOString();
    } else {
      this.globalConfigs.push({
        id: "cfg-" + Math.random().toString(36).substring(2, 9),
        tenantId: this.tenantId,
        configKey: key,
        configValue: value,
        groupName,
        isEncrypted: false,
        updatedAt: new Date().toISOString(),
      });
    }
    this.publishEvent("ConfigUpdated", { configKey: key, groupName, newValue: value });
  }

  public isFeatureEnabled(flagKey: string): boolean {
    const flag = this.featureFlags.find((f) => f.flagKey === flagKey);
    return flag ? flag.isEnabled : false;
  }

  public toggleFeatureFlag(flagKey: string): boolean {
    const flag = this.featureFlags.find((f) => f.flagKey === flagKey);
    if (flag) {
      flag.isEnabled = !flag.isEnabled;
      this.publishEvent("FeatureFlagUpdated", {
        flagKey,
        isEnabled: flag.isEnabled,
        rolloutPercentage: flag.rolloutPercentage,
      });
      return true;
    }
    return false;
  }

  public updateFeatureRollout(flagKey: string, percentage: number): void {
    const flag = this.featureFlags.find((f) => f.flagKey === flagKey);
    if (flag) {
      flag.rolloutPercentage = percentage;
      this.publishEvent("FeatureFlagUpdated", {
        flagKey,
        isEnabled: flag.isEnabled,
        rolloutPercentage: percentage,
      });
    }
  }

  // ============================================================================
  // SCHEDULER & JOB QUEUE ENGINE
  // ============================================================================
  public submitJob(jobName: string, queueName: any, jobType: any, cronExpression: string | undefined, payload: any, delaySeconds = 0): SchedulerJobEntity {
    const newJob: SchedulerJobEntity = {
      id: "job-" + Math.random().toString(36).substring(2, 9),
      tenantId: this.tenantId,
      jobName,
      queueName,
      jobType,
      cronExpression,
      payload,
      status: "pending",
      priority: 0,
      maxRetries: 3,
      attemptsMade: 0,
      runAfter: new Date(Date.now() + delaySeconds * 1000).toISOString(),
    };
    this.schedulerJobs.unshift(newJob);
    this.publishEvent("SchedulerJobCreated", {
      jobId: newJob.id,
      jobName: newJob.jobName,
      queueName: newJob.queueName,
      runAfter: newJob.runAfter,
    });
    return newJob;
  }

  private initSchedulerTicker() {
    // Run an evaluation of jobs every 15 seconds to execute "pending" jobs
    setInterval(() => {
      this.schedulerJobs.forEach((job) => {
        if (job.status === "pending" && new Date(job.runAfter) <= new Date()) {
          this.executeScheduledJob(job.id);
        }
      });
    }, 15000);
  }

  public executeScheduledJob(jobId: string): void {
    const job = this.schedulerJobs.find((j) => j.id === jobId);
    if (!job) return;

    job.status = "processing";
    job.attemptsMade += 1;
    job.lastRunAt = new Date().toISOString();
    
    this.publishEvent("SchedulerJobDispatched", { jobId, queueName: job.queueName, dispatchedAt: job.lastRunAt });

    // Simulate short background worker latency
    setTimeout(() => {
      const isSuccessful = Math.random() > 0.1; // 90% success rate simulated
      if (isSuccessful) {
        job.status = "completed";
        this.publishEvent("SchedulerJobExecuted", {
          jobId,
          jobName: job.jobName,
          durationMs: Math.floor(Math.random() * 300) + 50,
          status: "completed",
        });
      } else {
        if (job.attemptsMade < job.maxRetries) {
          job.status = "pending";
          // backoff reschedule
          job.runAfter = new Date(Date.now() + 10000 * job.attemptsMade).toISOString();
        } else {
          job.status = "failed";
          job.errorLog = "Execution failed on final attempt. Connection pool exhausted on simulated remote driver.";
        }
        this.publishEvent("SchedulerJobExecuted", {
          jobId,
          jobName: job.jobName,
          durationMs: Math.floor(Math.random() * 100) + 10,
          status: "failed",
        });
      }
    }, 1000);
  }

  // ============================================================================
  // TEMPLATES & FILE STORAGE
  // ============================================================================
  public renderTemplate(code: string, context: Record<string, any>): string {
    const tmpl = this.templates.find((t) => t.templateCode === code);
    if (!tmpl) return `Template with code [${code}] not found in registry.`;

    let result = tmpl.bodyTemplate;
    // Basic mustache replacement syntax
    Object.keys(context).forEach((key) => {
      const regex = new RegExp(`{{\\s*${key}\\s*}}`, "g");
      result = result.replace(regex, String(context[key]));
    });

    return result;
  }

  public updateTemplateBody(code: string, body: string, subject?: string): void {
    const tmpl = this.templates.find((t) => t.templateCode === code);
    if (tmpl) {
      tmpl.bodyTemplate = body;
      if (subject !== undefined) tmpl.subjectTemplate = subject;
    }
  }

  public registerUploadedFile(fileName: string, mimeType: string, sizeBytes: number, isPublic = true): FileRegistryEntity {
    const fileKey = `uploads/${Date.now()}_${fileName.replace(/\s+/g, "_")}`;
    const mockUrls: Record<string, string> = {
      "image/png": "https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=800",
      "image/jpeg": "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800",
      "application/pdf": "https://documents.lajostore.io/invoices/mock_signed_note.pdf",
    };
    const fileUrl = mockUrls[mimeType] || "https://images.unsplash.com/photo-1557683316-973673baf926?w=800";

    const newFile: FileRegistryEntity = {
      id: "file-" + Math.random().toString(36).substring(2, 9),
      tenantId: this.tenantId,
      fileKey,
      fileName,
      mimeType,
      fileSizeBytes: sizeBytes,
      storageProvider: this.activeStoragePlugin === "local_fs" ? "local" : "s3",
      fileUrl,
      isPublic,
      createdAt: new Date().toISOString(),
    };

    this.files.unshift(newFile);
    this.publishEvent("FileUploaded", {
      fileKey,
      fileName,
      fileUrl,
      mimeType,
    });
    return newFile;
  }

  public deleteFile(id: string): boolean {
    const idx = this.files.findIndex((f) => f.id === id);
    if (idx !== -1) {
      const removed = this.files[idx];
      this.files.splice(idx, 1);
      this.publishEvent("FileDeleted", { fileKey: removed.fileKey });
      return true;
    }
    return false;
  }

  // ============================================================================
  // SECRET VAULT
  // ============================================================================
  public rotateSecret(key: string, rawValue: string): void {
    const encrypted = `AES_256_GCM::${btoa(rawValue)}`;
    const iv = Math.random().toString(16).substring(2, 14);

    const secret = this.secretVault.find((s) => s.secretKey === key);
    if (secret) {
      secret.encryptedValue = encrypted;
      secret.decryptionIv = iv;
      secret.lastRotatedAt = new Date().toISOString();
    } else {
      this.secretVault.push({
        id: "sec-" + Math.random().toString(36).substring(2, 9),
        tenantId: this.tenantId,
        secretKey: key,
        encryptedValue: encrypted,
        decryptionIv: iv,
        createdAt: new Date().toISOString(),
        lastRotatedAt: new Date().toISOString(),
      });
    }

    this.publishEvent("SecretRotated", { secretKey: key, rotatedAt: new Date().toISOString() });
  }

  // ============================================================================
  // WEBHOOK HUB SUBSCRIBER
  // ============================================================================
  public createWebhookSubscription(endpointUrl: string, eventTopics: string[]): WebhookSubscriptionEntity {
    const newSub: WebhookSubscriptionEntity = {
      id: "wh-" + Math.random().toString(36).substring(2, 9),
      tenantId: this.tenantId,
      endpointUrl,
      eventTopics,
      signingSecret: "whsec_" + Math.random().toString(36).substring(2, 12) + Math.random().toString(36).substring(2, 12),
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    this.webhookSubscriptions.unshift(newSub);
    return newSub;
  }

  public deleteWebhookSubscription(id: string): boolean {
    const idx = this.webhookSubscriptions.findIndex((sub) => sub.id === id);
    if (idx !== -1) {
      this.webhookSubscriptions.splice(idx, 1);
      return true;
    }
    return false;
  }

  // ============================================================================
  // CONVERTERS & FORMATTERS (LOCALIZATION ENGINE)
  // ============================================================================
  public formatValueAsCurrency(amount: number, currencyCode: string = "INR", locale: string = "en-IN"): string {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currencyCode,
    }).format(amount);
  }

  public formatDateTime(dateStr: string, locale: string = "en-IN", options?: Intl.DateTimeFormatOptions): string {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat(locale, options || {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  }

  // ============================================================================
  // GLOBAL GLOBAL SEARCH INDEX ENGINE
  // ============================================================================
  public searchPlatformIndex(query: string): Array<{
    type: "Service Zone" | "Job" | "Config" | "File" | "Template";
    id: string;
    title: string;
    description: string;
    score: number;
  }> {
    const lowercaseQuery = query.toLowerCase().trim();
    if (!lowercaseQuery) return [];

    const results: Array<{
      type: "Service Zone" | "Job" | "Config" | "File" | "Template";
      id: string;
      title: string;
      description: string;
      score: number;
    }> = [];

    // Search Zones
    this.serviceZones.forEach((z) => {
      let score = 0;
      if (z.name.toLowerCase().includes(lowercaseQuery)) score += 40;
      if (z.code.toLowerCase().includes(lowercaseQuery)) score += 50;
      if (z.pincodes && z.pincodes.some((p) => p.includes(lowercaseQuery))) score += 60;

      if (score > 0) {
        results.push({
          type: "Service Zone",
          id: z.id,
          title: `Zone: ${z.name}`,
          description: `Code: ${z.code} | Type: ${z.type} | Active: ${z.isActive ? "Yes" : "No"}`,
          score,
        });
      }
    });

    // Search Jobs
    this.schedulerJobs.forEach((j) => {
      let score = 0;
      if (j.jobName.toLowerCase().includes(lowercaseQuery)) score += 30;
      if (j.queueName.toLowerCase().includes(lowercaseQuery)) score += 20;
      if (j.status.toLowerCase().includes(lowercaseQuery)) score += 10;

      if (score > 0) {
        results.push({
          type: "Job",
          id: j.id,
          title: `Scheduler Job: ${j.jobName}`,
          description: `Queue: ${j.queueName} | Type: ${j.jobType} | Status: ${j.status}`,
          score,
        });
      }
    });

    // Search Configs
    this.globalConfigs.forEach((c) => {
      let score = 0;
      if (c.configKey.toLowerCase().includes(lowercaseQuery)) score += 40;
      if (String(c.configValue).toLowerCase().includes(lowercaseQuery)) score += 20;

      if (score > 0) {
        results.push({
          type: "Config",
          id: c.id,
          title: `Config Key: ${c.configKey}`,
          description: `Group: ${c.groupName} | Value: ${JSON.stringify(c.configValue)}`,
          score,
        });
      }
    });

    // Search Files
    this.files.forEach((f) => {
      let score = 0;
      if (f.fileName.toLowerCase().includes(lowercaseQuery)) score += 50;
      if (f.fileKey.toLowerCase().includes(lowercaseQuery)) score += 40;

      if (score > 0) {
        results.push({
          type: "File",
          id: f.id,
          title: `Stored File: ${f.fileName}`,
          description: `Key: ${f.fileKey} | Size: ${(f.fileSizeBytes / 1024).toFixed(1)} KB | Provider: ${f.storageProvider}`,
          score,
        });
      }
    });

    // Search Templates
    this.templates.forEach((t) => {
      let score = 0;
      if (t.templateCode.toLowerCase().includes(lowercaseQuery)) score += 50;
      if (t.name.toLowerCase().includes(lowercaseQuery)) score += 30;
      if (t.bodyTemplate.toLowerCase().includes(lowercaseQuery)) score += 10;

      if (score > 0) {
        results.push({
          type: "Template",
          id: t.id,
          title: `Template: ${t.name}`,
          description: `Code: ${t.templateCode} | Channel: ${t.channel} | Locale: ${t.locale}`,
          score,
        });
      }
    });

    return results.sort((a, b) => b.score - a.score);
  }

  // ============================================================================
  // NOTIFICATIONS ENGINE
  // ============================================================================
  public initNotificationQueueTicker() {
    setInterval(() => {
      this.processNotificationQueue();
    }, 10000);
  }

  public queueNotification(
    channel: "EMAIL" | "SMS" | "WHATSAPP" | "PUSH" | "IN_APP",
    recipient: string,
    templateCode: string,
    context: Record<string, any>,
    delaySeconds = 0
  ): NotificationQueueEntity {
    const body = this.renderTemplate(templateCode, context);
    const tmpl = this.templates.find((t) => t.templateCode === templateCode);
    const subject = tmpl?.subjectTemplate ? this.renderTemplate(templateCode + "_subject", context) || tmpl.subjectTemplate : undefined;

    const newNotification: NotificationQueueEntity = {
      id: "notif-" + Math.random().toString(36).substring(2, 9),
      tenantId: this.tenantId,
      channel,
      recipient,
      templateCode,
      subject: subject || undefined,
      body,
      status: "queued",
      attempts: 0,
      scheduledAt: new Date(Date.now() + delaySeconds * 1000).toISOString(),
      createdAt: new Date().toISOString(),
    };

    this.notificationsQueue.unshift(newNotification);
    this.publishEvent("NotificationQueued", {
      notificationId: newNotification.id,
      channel,
      recipient,
      scheduledFor: newNotification.scheduledAt,
    });
    return newNotification;
  }

  public processNotificationQueue(): void {
    const now = new Date();
    this.notificationsQueue.forEach((notif) => {
      if (notif.status === "queued" && new Date(notif.scheduledAt) <= now) {
        notif.status = "sending";
        
        // Simulate minor gateway/SMTP delay
        setTimeout(() => {
          const isSuccessful = Math.random() > 0.15; // 85% success rate
          notif.attempts += 1;
          if (isSuccessful) {
            notif.status = "sent";
            this.publishEvent("NotificationDispatched", {
              notificationId: notif.id,
              channel: notif.channel,
              recipient: notif.recipient,
              status: "success",
            });
          } else {
            notif.status = "failed";
            notif.error = "Connection timeout with SMS/Email Gateway Provider.";
            this.publishEvent("NotificationDispatched", {
              notificationId: notif.id,
              channel: notif.channel,
              recipient: notif.recipient,
              status: "failed",
              error: notif.error,
            });
          }
        }, 800);
      }
    });
  }

  public retryNotification(id: string): void {
    const notif = this.notificationsQueue.find((n) => n.id === id);
    if (notif) {
      notif.status = "queued";
      notif.error = undefined;
      notif.scheduledAt = new Date().toISOString();
      this.processNotificationQueue();
    }
  }

  // ============================================================================
  // API KEY GENERATOR
  // ============================================================================
  public generateApiKey(name: string, rateLimitRpm: number): ApiKeyEntity {
    const keyPrefix = "lajo_pk_" + Math.random().toString(36).substring(2, 6);
    const randomSuffix = Math.random().toString(36).substring(2, 12);
    const keyString = `${keyPrefix}_live_${randomSuffix}`;

    const newKey: ApiKeyEntity = {
      id: "key-" + Math.random().toString(36).substring(2, 9),
      name,
      keyString,
      rateLimitRpm,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    this.apiKeys.unshift(newKey);
    this.publishEvent("ApiKeyGenerated", { keyId: newKey.id, name, rateLimitRpm });

    // Pre-seed an API Log for it
    this.apiLogs.unshift({
      id: "log-" + Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toISOString(),
      apiKeyName: name,
      endpoint: "GET /api/v1/platform/config/currency_default",
      statusCode: 200,
      latencyMs: 14,
    });

    return newKey;
  }

  public toggleApiKey(id: string): void {
    const key = this.apiKeys.find((k) => k.id === id);
    if (key) {
      key.isActive = !key.isActive;
      this.publishEvent("ApiKeyStatusChanged", { keyId: id, isActive: key.isActive });
    }
  }

  // ============================================================================
  // LOCALIZATION LANGUAGE PREFERENCES
  // ============================================================================
  public setLanguage(lang: "en" | "es" | "ar" | "hi"): void {
    this.activeLanguage = lang;
    this.textDirection = lang === "ar" ? "rtl" : "ltr";
    this.publishEvent("LanguageChanged", { locale: lang, textDirection: this.textDirection });
  }

  public formatValueWithPreferences(amount: number): string {
    const currencyMap = { en: "INR", es: "EUR", ar: "AED", hi: "INR" };
    const localeMap = { en: "en-IN", es: "es-ES", ar: "ar-AE", hi: "hi-IN" };
    const currentCurrency = currencyMap[this.activeLanguage] || "INR";
    const currentLocale = localeMap[this.activeLanguage] || "en-IN";
    return this.formatValueAsCurrency(amount, currentCurrency, currentLocale);
  }

  public formatDateWithPreferences(dateStr: string): string {
    const localeMap = { en: "en-IN", es: "es-ES", ar: "ar-AE", hi: "hi-IN" };
    const currentLocale = localeMap[this.activeLanguage] || "en-IN";
    if (this.dateFormatStyle === "ISO") {
      return new Date(dateStr).toISOString().split("T")[0];
    } else if (this.dateFormatStyle === "US") {
      return new Date(dateStr).toLocaleDateString("en-US", { dateStyle: "medium" });
    }
    return this.formatDateTime(dateStr, currentLocale, { dateStyle: "medium" });
  }
}

// Global Singleton Export for Platform services in the UI
export const platformSdk = new PlatformServicesEngine();
