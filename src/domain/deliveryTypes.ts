/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ============================================================================
// DELIVERABLE #1: DELIVERY DOMAIN ARCHITECTURE (OVERVIEW)
// ============================================================================
/**
 * Lajo Store OS Delivery & Fulfillment Domain Architecture
 * --------------------------------------------------------
 * High-performance, multi-tenant logistics coordinator. Uses a dynamic 
 * Plugin-Adapter pattern to isolate specific courier carrier API structures.
 *
 *                             [ Order SDK ]
 *                                   │
 *                                   ▼
 *      ┌────────────────────────────────────────────────────────┐
 *      │                   FULFILLMENT PLANNER                  │
 *      │ (Determines warehouses, splits, dark stores, vendors)  │
 *      └──────────────────────┬─────────────────────────────────┘
 *                             │
 *                             ▼
 *      ┌────────────────────────────────────────────────────────┐
 *      │                    SHIPMENT ENGINE                     │
 *      │ (Package grouping, dimension weighting, routing zones) │
 *      └──────────────────────┬─────────────────────────────────┘
 *                             │
 *                             ▼
 *      ┌────────────────────────────────────────────────────────┐
 *      │                    COURIER REGISTRY                    │
 *      │  (Dynamic routing ranking, rates & booking plugins)    │
 *      └──────┬───────────────────┬───────────────────┬─────────┘
 *             │                   │                   │
 *             ▼                   ▼                   ▼
 *       [ Delhivery ]        [ Blue Dart ]       [ DHL Express ]
 *             │                   │                   │
 *             └───────────────────┼───────────────────┘
 *                                 ▼
 *      ┌────────────────────────────────────────────────────────┐
 *      │                    TRACKING ENGINE                     │
 *      │  (Live milestone tracking, ETA predictions, webhooks) │
 *      └──────────────────────┬─────────────────────────────────┘
 *                             │
 *                             ▼
 *      ┌────────────────────────────────────────────────────────┐
 *      │                 DISPATCH & EXCEPTION                   │
 *      │ (Proof of Delivery captures, fail/escalate reattempts) │
 *      └────────────────────────────────────────────────────────┘
 */

// ============================================================================
// DELIVERABLE #3: POSTGRESQL SCHEMA (DDL DOCUMENTATION)
// ============================================================================
export const POSTGRES_DELIVERY_SCHEMA_DDL = `
-- Create Schema
CREATE SCHEMA IF NOT EXISTS lajo_delivery;

-- 1. Shipments Table
CREATE TABLE lajo_delivery.shipments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL,
    order_id VARCHAR(100) NOT NULL,
    order_number VARCHAR(100) NOT NULL,
    fulfillment_strategy VARCHAR(50) NOT NULL DEFAULT 'single_source',
    source_location_id VARCHAR(100) NOT NULL,
    source_location_type VARCHAR(50) NOT NULL, -- 'warehouse', 'dark_store', 'vendor', 'branch'
    destination_address JSONB NOT NULL,
    shipping_priority VARCHAR(20) NOT NULL DEFAULT 'standard', -- 'express', 'standard', 'economy'
    status VARCHAR(50) NOT NULL DEFAULT 'pending', -- 'pending', 'allocated', 'dispatched', 'in_transit', 'out_for_delivery', 'delivered', 'failed', 'cancelled'
    courier_id VARCHAR(50),
    tracking_code VARCHAR(100),
    labels_url VARCHAR(512),
    estimated_delivery_at TIMESTAMP WITH TIME ZONE,
    actual_delivery_at TIMESTAMP WITH TIME ZONE,
    optimistic_version INT NOT NULL DEFAULT 1,
    metadata JSONB DEFAULT '{}'::jsonb,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_shipments_tenant_order ON lajo_delivery.shipments(tenant_id, order_id);
CREATE INDEX idx_shipments_tracking_code ON lajo_delivery.shipments(tracking_code);

-- 2. Shipment Packages Table
CREATE TABLE lajo_delivery.shipment_packages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shipment_id UUID REFERENCES lajo_delivery.shipments(id) ON DELETE CASCADE,
    tenant_id VARCHAR(50) NOT NULL,
    weight_kg DECIMAL(10,2) NOT NULL DEFAULT 0.0,
    length_cm DECIMAL(10,2) NOT NULL DEFAULT 0.0,
    width_cm DECIMAL(10,2) NOT NULL DEFAULT 0.0,
    height_cm DECIMAL(10,2) NOT NULL DEFAULT 0.0,
    volumetric_weight_kg DECIMAL(10,2) NOT NULL DEFAULT 0.0,
    packaging_type VARCHAR(50) NOT NULL DEFAULT 'corrugated_box',
    items JSONB NOT NULL, -- Array of products: {sku, name, quantity}
    status VARCHAR(50) NOT NULL DEFAULT 'prepared',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Courier Plugins Table
CREATE TABLE lajo_delivery.courier_plugins (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    priority INT NOT NULL DEFAULT 1,
    routing_zones JSONB NOT NULL DEFAULT '[]'::jsonb,
    config JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Tracking Milestones Table
CREATE TABLE lajo_delivery.tracking_milestones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shipment_id UUID REFERENCES lajo_delivery.shipments(id) ON DELETE CASCADE,
    tenant_id VARCHAR(50) NOT NULL,
    tracking_code VARCHAR(100) NOT NULL,
    status VARCHAR(50) NOT NULL,
    location_string VARCHAR(256) NOT NULL,
    gps_coordinates VARCHAR(50),
    notes VARCHAR(512),
    occurred_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Pickup Bookings Table
CREATE TABLE lajo_delivery.pickup_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL,
    courier_id VARCHAR(50) NOT NULL,
    pickup_type VARCHAR(30) NOT NULL, -- 'warehouse', 'store', 'vendor', 'return'
    address JSONB NOT NULL,
    scheduled_date DATE NOT NULL,
    time_slot VARCHAR(50) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'scheduled', -- 'scheduled', 'completed', 'missed', 'cancelled'
    shipment_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Proof of Delivery Table
CREATE TABLE lajo_delivery.proof_of_deliveries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shipment_id UUID REFERENCES lajo_delivery.shipments(id) ON DELETE CASCADE,
    tenant_id VARCHAR(50) NOT NULL,
    otp_code VARCHAR(10) NOT NULL,
    otp_verified BOOLEAN NOT NULL DEFAULT FALSE,
    digital_signature_base64 TEXT,
    photo_url VARCHAR(512),
    gps_coordinates VARCHAR(50) NOT NULL,
    receiver_details JSONB NOT NULL, -- {name, relation_to_customer, contact_number}
    captured_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- 7. Delivery Exceptions Table
CREATE TABLE lajo_delivery.delivery_exceptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shipment_id UUID REFERENCES lajo_delivery.shipments(id) ON DELETE CASCADE,
    tenant_id VARCHAR(50) NOT NULL,
    exception_code VARCHAR(50) NOT NULL, -- 'CUSTOMER_UNAVAILABLE', 'INCORRECT_ADDRESS', 'PACKAGE_DAMAGED', 'ROUTE_DELAY'
    description TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'pending', -- 'pending', 'resolved', 'escalated'
    reattempts_count INT NOT NULL DEFAULT 0,
    escalation_workflow JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. Reverse Logistics Pickups Table
CREATE TABLE lajo_delivery.reverse_pickups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id VARCHAR(50) NOT NULL,
    original_shipment_id UUID,
    order_id VARCHAR(100) NOT NULL,
    return_type VARCHAR(30) NOT NULL, -- 'refund_return', 'exchange', 'repair', 'replacement'
    pickup_address JSONB NOT NULL,
    courier_id VARCHAR(50) NOT NULL,
    tracking_code VARCHAR(100),
    status VARCHAR(50) NOT NULL DEFAULT 'assigned', -- 'assigned', 'dispatched', 'picked_up', 'received_at_warehouse', 'inspected'
    refurbishment_status VARCHAR(50), -- 'sent_to_refurbish', 'scrapped', 'relisted'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
`;

// ============================================================================
// DELIVERABLE #4: ENTITY RELATIONSHIP (ER) MODEL REPRESENTATION
// ============================================================================
export const ENTIRE_DELIVERY_ER_DIAGRAM = `
  +------------------+             +-----------------------+
  |    Shipments     | 1 ------- * |   Shipment_Packages   |
  |------------------|             |-----------------------|
  | id (PK)          |             | id (PK)               |
  | tenant_id        |             | shipment_id (FK)      |
  | order_id         |             | weight_kg             |
  | courier_id       |             | items (JSONB)         |
  +--------┬---------+             +-----------------------+
           │
           │ 1
           ├─────────────────────────* (Tracking_Milestones)
           │ 1
           ├─────────────────────────1 (Proof_of_Deliveries)
           │ 1
           ├─────────────────────────* (Delivery_Exceptions)
           │
           ▼ *
  +-----------------------+
  |    Pickup_Bookings    |
  |-----------------------|
  | id (PK)               |
  | courier_id            |
  | shipment_ids (JSONB)  |
  +-----------------------+
`;

// ============================================================================
// DELIVERABLE #5: REST API CONTRACTS (ROUTING INTERFACES)
// ============================================================================
export interface IDeliveryRestAPI {
  // Shipments API
  "POST /api/v1/shipments": {
    req: { orderId: string; fulfillmentStrategy: string; sourceLocationId: string; destinationAddress: Address; items: PackageItem[]; shippingPriority?: string };
    res: { success: boolean; shipment: ShipmentEntity };
  };
  "GET /api/v1/shipments/:id": {
    res: ShipmentEntity;
  };
  "POST /api/v1/shipments/:id/split": {
    req: { packages: Array<{ items: PackageItem[]; weight: number }> };
    res: { success: boolean; splits: ShipmentEntity[] };
  };
  "POST /api/v1/shipments/:id/hold": {
    req: { reason: string };
    res: { success: boolean; status: string };
  };

  // Tracking API
  "GET /api/v1/tracking/:code": {
    res: { trackingCode: string; status: string; predictedETA: string; milestones: MilestoneEntity[] };
  };
  "POST /api/v1/tracking/webhooks/receiver": {
    req: { courier: string; event: string; trackingCode: string; location: string; notes?: string; timestamp: string };
    res: { acknowledged: boolean };
  };

  // Pickup Scheduling API
  "POST /api/v1/pickups/schedule": {
    req: { courierId: string; pickupType: "warehouse" | "store" | "vendor" | "return"; address: Address; date: string; timeSlot: string; shipmentIds: string[] };
    res: { success: boolean; bookingId: string; labelPdfUrl: string };
  };

  // Proof of Delivery API
  "POST /api/v1/pod/capture": {
    req: { shipmentId: string; otpCode: string; signatureBase64?: string; photoUrl?: string; gpsCoordinates: string; receiverName: string; relation: string };
    res: { success: boolean; auditCode: string };
  };

  // Exceptions / Reverse Logistics
  "POST /api/v1/exceptions/:id/reattempt": {
    req: { notes: string };
    res: { success: boolean; currentAttempts: number };
  };
  "POST /api/v1/reverse/pickup": {
    req: { orderId: string; returnType: string; pickupAddress: Address; courierId: string };
    res: { success: boolean; returnTrackingCode: string };
  };
}

// ============================================================================
// DELIVERABLE #12: PERMISSION MATRIX (ROLE-BASED ACCESS CONTROL)
// ============================================================================
export type DeliveryRole = "Super Admin" | "Warehouse Manager" | "Logistics Clerk" | "Delivery Agent" | "Customer Service Representative";

export const DELIVERY_PERMISSION_MATRIX: Record<DeliveryRole, string[]> = {
  "Super Admin": [
    "shipment:create", "shipment:view", "shipment:edit", "shipment:cancel", "shipment:hold",
    "courier:register", "courier:toggle", "courier:configure",
    "pickup:schedule", "pickup:update",
    "pod:capture", "pod:bypass",
    "exception:resolve", "exception:escalate",
    "reverse:initiate", "reverse:process",
    "analytics:view", "settings:edit"
  ],
  "Warehouse Manager": [
    "shipment:create", "shipment:view", "shipment:edit", "shipment:hold",
    "pickup:schedule", "pickup:update",
    "pod:capture",
    "exception:resolve",
    "reverse:process",
    "analytics:view"
  ],
  "Logistics Clerk": [
    "shipment:view", "shipment:edit",
    "pickup:schedule",
    "pod:capture"
  ],
  "Delivery Agent": [
    "shipment:view",
    "pod:capture",
    "exception:escalate"
  ],
  "Customer Service Representative": [
    "shipment:view",
    "exception:resolve",
    "reverse:initiate",
    "analytics:view"
  ]
};

// ============================================================================
// DELIVERABLE #13: TRACKING STATE MACHINE RULES
// ============================================================================
export type ShipmentStatus = 
  | "pending"
  | "allocated"
  | "dispatched"
  | "in_transit"
  | "out_for_delivery"
  | "delivered"
  | "failed"
  | "cancelled";

export const SHIPMENT_STATE_TRANSITIONS: Record<ShipmentStatus, ShipmentStatus[]> = {
  pending: ["allocated", "cancelled"],
  allocated: ["dispatched", "cancelled"],
  dispatched: ["in_transit", "failed", "cancelled"],
  in_transit: ["out_for_delivery", "failed"],
  out_for_delivery: ["delivered", "failed"],
  delivered: [], // Terminal State
  failed: ["out_for_delivery", "cancelled"], // Re-attempts
  cancelled: [] // Terminal State
};

// ============================================================================
// CORE DATATYPES & ENTITY INTERFACES
// ============================================================================

export interface Address {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
}

export interface PackageItem {
  productId: string;
  sku: string;
  name: string;
  quantity: number;
}

export interface PackageSpecs {
  weightKg: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  volumetricWeightKg: number;
  packagingType: "corrugated_box" | "bubble_mailer" | "poly_bag" | "pallet";
}

export interface ShipmentEntity {
  id: string;
  tenantId: string;
  orderId: string;
  orderNumber: string;
  fulfillmentStrategy: "single_source" | "nearest_split" | "branch_dark_store" | "vendor_direct";
  sourceLocationId: string;
  sourceLocationType: "warehouse" | "dark_store" | "vendor" | "branch";
  destinationAddress: Address;
  shippingPriority: "economy" | "standard" | "express" | "same_day";
  status: ShipmentStatus;
  courierId?: string; // matched dynamic courier plugin
  courierName?: string;
  trackingCode?: string;
  labelsUrl?: string;
  packages: ShipmentPackageEntity[];
  estimatedDeliveryAt?: string;
  actualDeliveryAt?: string;
  isDeleted: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
  metadata?: Record<string, any>;
}

export interface ShipmentPackageEntity {
  id: string;
  shipmentId: string;
  tenantId: string;
  specs: PackageSpecs;
  items: PackageItem[];
  status: "prepared" | "scanned" | "sealed" | "loaded";
  createdAt: string;
}

export interface DynamicCourierPlugin {
  id: string;
  name: string;
  isEnabled: boolean;
  priority: number; // Routing decision multiplier
  baseChargeINR: number;
  chargePerKgINR: number;
  avgDeliveryDays: number;
  apiEndpoint: string;
  routingZones: string[]; // e.g., ["North-East", "Metro", "Tier-2"]
  configKeys: Record<string, string>;
}

export interface MilestoneEntity {
  id: string;
  shipmentId: string;
  tenantId: string;
  trackingCode: string;
  status: ShipmentStatus;
  locationString: string;
  gpsCoordinates?: string;
  notes?: string;
  occurredAt: string;
}

export interface PickupBookingEntity {
  id: string;
  tenantId: string;
  courierId: string;
  courierName: string;
  pickupType: "warehouse" | "store" | "vendor" | "return";
  address: Address;
  scheduledDate: string;
  timeSlot: string;
  status: "scheduled" | "completed" | "missed" | "cancelled";
  shipmentIds: string[];
  createdAt: string;
}

export interface ProofOfDeliveryEntity {
  id: string;
  shipmentId: string;
  tenantId: string;
  otpCode: string;
  otpVerified: boolean;
  digitalSignatureBase64?: string;
  photoUrl?: string;
  gpsCoordinates: string;
  receiverDetails: {
    name: string;
    relationToCustomer: string;
    contactNumber: string;
  };
  capturedAt: string;
}

export interface DeliveryExceptionEntity {
  id: string;
  shipmentId: string;
  tenantId: string;
  exceptionCode: "CUSTOMER_UNAVAILABLE" | "INCORRECT_ADDRESS" | "PACKAGE_DAMAGED" | "FORCE_MAJEURE" | "LOST_IN_TRANSIT";
  description: string;
  status: "pending" | "resolved" | "escalated";
  reattemptsCount: number;
  maxReattemptsAllowed: number;
  escalationWorkflow: {
    currentEscalationLevel: number;
    assignedTo: string;
    logs: string[];
  };
  createdAt: string;
}

export interface ReversePickupEntity {
  id: string;
  tenantId: string;
  originalShipmentId?: string;
  orderId: string;
  returnType: "refund_return" | "exchange" | "replacement" | "repair";
  pickupAddress: Address;
  courierId: string;
  courierName: string;
  trackingCode?: string;
  status: "assigned" | "dispatched" | "picked_up" | "received_at_warehouse" | "inspected" | "completed";
  refurbishmentStatus?: "inspected_relist" | "refurbished_grade_a" | "refurbished_grade_b" | "scrapped";
  createdAt: string;
}

// ============================================================================
// DELIVERABLE #7: REPOSITORY INTERFACES
// ============================================================================
export interface IDeliveryShipmentRepository {
  save(shipment: ShipmentEntity): Promise<ShipmentEntity>;
  findById(id: string): Promise<ShipmentEntity | null>;
  findByTrackingCode(code: string): Promise<ShipmentEntity | null>;
  queryShipments(tenantId: string, filter: Record<string, any>): Promise<ShipmentEntity[]>;
}

export interface IDeliveryExceptionRepository {
  logException(exception: DeliveryExceptionEntity): Promise<DeliveryExceptionEntity>;
  resolveException(id: string, notes: string): Promise<boolean>;
  findPendingByShipmentId(shipmentId: string): Promise<DeliveryExceptionEntity[]>;
}
