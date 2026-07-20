/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  VendorEntity,
  DocumentVerificationEntity,
  VendorBranchEntity,
  VendorContactEntity,
  VendorBankAccountEntity,
  TaxProfileEntity,
  CommissionProfileEntity,
  SettlementPreferenceEntity,
  ContractEntity,
  VendorPerformanceEntity,
  VendorRatingEntity,
  ServiceAreaEntity,
  VendorAuditLogEntity,
  SupportedBusinessType,
  VendorStatus,
  DocumentType,
} from "../domain/vendorTypes";

import {
  VendorRegisteredEvent,
  VendorSubmittedEvent,
  VendorApprovedEvent,
  VendorRejectedEvent,
  VendorSuspendedEvent,
  VendorActivatedEvent,
  VendorDocumentVerifiedEvent,
  VendorProfileUpdatedEvent,
  VendorBranchAddedEvent,
  VendorDomainEvent,
} from "../domain/vendorEvents";

import { platformSdk } from "./platformSdk";

// ============================================================================
// POSTGRESQL SCHEMA (ENTERPRISE DDL)
// ============================================================================
export const POSTGRESQL_VENDOR_SCHEMA_DDL = `
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Vendors Master Table
CREATE TABLE lajo_vendors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    business_name VARCHAR(255) NOT NULL,
    owner_name VARCHAR(255) NOT NULL,
    mobile VARCHAR(15) NOT NULL,
    email VARCHAR(255) NOT NULL,
    business_type VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Draft',
    product_categories TEXT[] NOT NULL DEFAULT '{}',
    business_categories TEXT[] NOT NULL DEFAULT '{}',
    services_offered TEXT[] NOT NULL DEFAULT '{}',
    version INT NOT NULL DEFAULT 1,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_vendors_tenant_status ON lajo_vendors (tenant_id, status) WHERE is_deleted = FALSE;
CREATE UNIQUE INDEX idx_vendors_mobile_unique ON lajo_vendors (mobile) WHERE is_deleted = FALSE;

-- 2. Document Verifications Table
CREATE TABLE lajo_vendor_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vendor_id UUID NOT NULL REFERENCES lajo_vendors(id) ON DELETE CASCADE,
    document_type VARCHAR(50) NOT NULL,
    document_number VARCHAR(100) NOT NULL,
    file_url VARCHAR(512) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Pending',
    verification_notes TEXT,
    verified_by VARCHAR(100),
    verified_at TIMESTAMP WITH TIME ZONE,
    expiry_date TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_documents_vendor ON lajo_vendor_documents (vendor_id);

-- 3. Branch Management Table
CREATE TABLE lajo_vendor_branches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vendor_id UUID NOT NULL REFERENCES lajo_vendors(id) ON DELETE CASCADE,
    branch_name VARCHAR(255) NOT NULL,
    warehouse_code VARCHAR(100),
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    district VARCHAR(100) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    manager_name VARCHAR(255) NOT NULL,
    manager_phone VARCHAR(15) NOT NULL,
    business_hours VARCHAR(255) NOT NULL,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_branches_vendor_pincode ON lajo_vendor_branches (vendor_id, pincode);

-- 4. Contact Directory Table
CREATE TABLE lajo_vendor_contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vendor_id UUID NOT NULL REFERENCES lajo_vendors(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    email VARCHAR(255) NOT NULL,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Bank Accounts Table
CREATE TABLE lajo_vendor_bank_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vendor_id UUID NOT NULL REFERENCES lajo_vendors(id) ON DELETE CASCADE,
    bank_name VARCHAR(255) NOT NULL,
    account_number VARCHAR(100) NOT NULL,
    ifsc_code VARCHAR(20) NOT NULL,
    upi_id VARCHAR(100),
    payment_type VARCHAR(20) NOT NULL,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Tax Profiles Table
CREATE TABLE lajo_vendor_tax_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vendor_id UUID NOT NULL REFERENCES lajo_vendors(id) ON DELETE CASCADE,
    gstin VARCHAR(15) NOT NULL,
    pan VARCHAR(10) NOT NULL,
    msme_registration_no VARCHAR(100),
    trade_license_no VARCHAR(100),
    fssai_license_no VARCHAR(100),
    drug_license_no VARCHAR(100),
    iso_certificate_no VARCHAR(100),
    tax_exempt BOOLEAN NOT NULL DEFAULT FALSE,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. Commission Profiles Table
CREATE TABLE lajo_vendor_commission_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vendor_id UUID NOT NULL REFERENCES lajo_vendors(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    base_value NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    rules_jsonb JSONB,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. Settlement Preferences Table
CREATE TABLE lajo_vendor_settlements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vendor_id UUID NOT NULL REFERENCES lajo_vendors(id) ON DELETE CASCADE,
    settlement_cycle VARCHAR(50) NOT NULL DEFAULT 'Weekly',
    bank_account_id UUID NOT NULL REFERENCES lajo_vendor_bank_accounts(id),
    minimum_payout_amount NUMERIC(12,2) NOT NULL DEFAULT 1000.00,
    reserve_percentage NUMERIC(5,2) NOT NULL DEFAULT 5.00,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. Contract Agreements Table
CREATE TABLE lajo_vendor_contracts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vendor_id UUID NOT NULL REFERENCES lajo_vendors(id) ON DELETE CASCADE,
    agreement_type VARCHAR(50) NOT NULL,
    document_url VARCHAR(512) NOT NULL,
    signed_at TIMESTAMP WITH TIME ZONE NOT NULL,
    commencement_date TIMESTAMP WITH TIME ZONE NOT NULL,
    expiry_date TIMESTAMP WITH TIME ZONE NOT NULL,
    renewal_alert_sent BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(50) NOT NULL DEFAULT 'Draft',
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. Performance Table
CREATE TABLE lajo_vendor_performance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vendor_id UUID NOT NULL UNIQUE REFERENCES lajo_vendors(id) ON DELETE CASCADE,
    acceptance_rate NUMERIC(5,2) NOT NULL DEFAULT 100.00,
    cancellation_rate NUMERIC(5,2) NOT NULL DEFAULT 0.00,
    return_rate NUMERIC(5,2) NOT NULL DEFAULT 0.00,
    fulfillment_sla_score NUMERIC(5,2) NOT NULL DEFAULT 100.00,
    avg_dispatch_time_hours NUMERIC(6,2) NOT NULL DEFAULT 24.00,
    avg_rating NUMERIC(3,2) NOT NULL DEFAULT 5.00,
    total_revenue NUMERIC(15,2) NOT NULL DEFAULT 0.00,
    growth_rate_pct NUMERIC(6,2) NOT NULL DEFAULT 0.00,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 11. Ratings Table
CREATE TABLE lajo_vendor_ratings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vendor_id UUID NOT NULL REFERENCES lajo_vendors(id) ON DELETE CASCADE,
    rating_type VARCHAR(50) NOT NULL,
    score INT NOT NULL,
    reviewer_name VARCHAR(255) NOT NULL,
    reviewer_id VARCHAR(100) NOT NULL,
    feedback_text TEXT,
    is_manually_reviewed BOOLEAN NOT NULL DEFAULT FALSE,
    reviewed_by VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 12. Service Areas Table
CREATE TABLE lajo_vendor_service_areas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vendor_id UUID NOT NULL REFERENCES lajo_vendors(id) ON DELETE CASCADE,
    states TEXT[] NOT NULL DEFAULT '{}',
    cities TEXT[] NOT NULL DEFAULT '{}',
    pincodes TEXT[] NOT NULL DEFAULT '{}',
    radius_km NUMERIC(6,2),
    polygon_coordinates_json TEXT,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 13. Audit Trail Table
CREATE TABLE lajo_vendor_audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vendor_id UUID NOT NULL REFERENCES lajo_vendors(id) ON DELETE CASCADE,
    performed_by VARCHAR(100) NOT NULL,
    action VARCHAR(255) NOT NULL,
    details TEXT NOT NULL,
    ip_address VARCHAR(45),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
`;

// ============================================================================
// ER DIAGRAM (MERMAID SPECIFICATION)
// ============================================================================
export const VENDOR_ER_DIAGRAM_MERMAID = `
erDiagram
    LAJO_VENDORS ||--o{ LAJO_VENDOR_DOCUMENTS : "holds"
    LAJO_VENDORS ||--o{ LAJO_VENDOR_BRANCHES : "operates"
    LAJO_VENDORS ||--o{ LAJO_VENDOR_CONTACTS : "maintains"
    LAJO_VENDORS ||--o{ LAJO_VENDOR_BANK_ACCOUNTS : "owns"
    LAJO_VENDORS ||--|| LAJO_VENDOR_TAX_PROFILES : "declares"
    LAJO_VENDORS ||--o{ LAJO_VENDOR_COMMISSION_PROFILES : "subject-to"
    LAJO_VENDORS ||--|| LAJO_VENDOR_SETTLEMENTS : "configures"
    LAJO_VENDORS ||--o{ LAJO_VENDOR_CONTRACTS : "executes"
    LAJO_VENDORS ||--|| LAJO_VENDOR_PERFORMANCE : "tracks"
    LAJO_VENDORS ||--o{ LAJO_VENDOR_RATINGS : "receives"
    LAJO_VENDORS ||--o{ LAJO_VENDOR_SERVICE_AREAS : "covers"
    LAJO_VENDORS ||--o{ LAJO_VENDOR_AUDIT_LOGS : "records"

    LAJO_VENDORS {
        uuid id PK
        string tenant_id
        string business_name
        string owner_name
        string status
        int version
        boolean is_deleted
    }
    LAJO_VENDOR_DOCUMENTS {
        uuid id PK
        uuid vendor_id FK
        string document_type
        string status
    }
    LAJO_VENDOR_BRANCHES {
        uuid id PK
        uuid vendor_id FK
        string branch_name
        string pincode
    }
    LAJO_VENDOR_TAX_PROFILES {
        uuid id PK
        uuid vendor_id FK
        string gstin
        string pan
    }
    LAJO_VENDOR_BANK_ACCOUNTS {
        uuid id PK
        uuid vendor_id FK
        string bank_name
        string account_number
        boolean is_default
    }
    LAJO_VENDOR_SETTLEMENTS {
        uuid id PK
        uuid vendor_id FK
        uuid bank_account_id FK
        string settlement_cycle
    }
    LAJO_VENDOR_CONTRACTS {
        uuid id PK
        uuid vendor_id FK
        string agreement_type
        date expiry_date
    }
    LAJO_VENDOR_PERFORMANCE {
        uuid id PK
        uuid vendor_id FK
        float avg_rating
        float total_revenue
    }
`;

// ============================================================================
// REST API CONTRACTS (REST V1)
// ============================================================================
export const VENDOR_REST_API_CONTRACTS = [
  {
    endpoint: "POST /api/v1/vendors/register",
    description: "Submit registration wizard details (Step 1-6)",
    requestBody: "{ businessName: string, ownerName: string, mobile: string, email: string, businessType: SupportedBusinessType, productCategories: string[], businessCategories: string[], servicesOffered: string[] }",
    response: "{ success: true, vendor: VendorEntity }"
  },
  {
    endpoint: "POST /api/v1/vendors/:id/documents",
    description: "Upload document for verification (Step 7)",
    requestBody: "{ documentType: DocumentType, documentNumber: string, fileUrl: string, fileName: string }",
    response: "{ success: true, document: DocumentVerificationEntity }"
  },
  {
    endpoint: "POST /api/v1/vendors/:id/submit-approval",
    description: "Final submit of registration wizard (Step 8)",
    requestBody: "{}",
    response: "{ success: true, status: 'Pending Approval' }"
  },
  {
    endpoint: "POST /api/v1/admin/vendors/:id/verify-document/:docId",
    description: "Admin approves or rejects a specific document",
    requestBody: "{ status: 'Verified' | 'Rejected', notes: string }",
    response: "{ success: true, document: DocumentVerificationEntity }"
  },
  {
    endpoint: "POST /api/v1/admin/vendors/:id/approve",
    description: "Admin grants final approval to activate vendor",
    requestBody: "{}",
    response: "{ success: true, vendor: VendorEntity }"
  },
  {
    endpoint: "POST /api/v1/admin/vendors/:id/reject",
    description: "Admin rejects vendor onboarding",
    requestBody: "{ reason: string }",
    response: "{ success: true, vendor: VendorEntity }"
  },
  {
    endpoint: "POST /api/v1/vendors/:id/branches",
    description: "Add a branch mapping and warehouse links",
    requestBody: "{ branchName: string, addressLine1: string, city: string, state: string, district: string, pincode: string, managerName: string, managerPhone: string, businessHours: string }",
    response: "{ success: true, branch: VendorBranchEntity }"
  },
  {
    endpoint: "GET /api/v1/vendors/:id/performance",
    description: "Fetch live performance analytics tracking matrix",
    requestBody: "void",
    response: "{ success: true, performance: VendorPerformanceEntity }"
  }
];

// ============================================================================
// VALIDATION UTILITIES & LAWS
// ============================================================================
export const VENDOR_VALIDATION = {
  isValidGSTIN: (gstin: string): boolean => {
    // 15 characters, alphanumeric pattern
    const regex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    return regex.test(gstin.trim().toUpperCase());
  },
  isValidPAN: (pan: string): boolean => {
    // 10 characters: 5 letters, 4 digits, 1 letter
    const regex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    return regex.test(pan.trim().toUpperCase());
  },
  isValidIFSC: (ifsc: string): boolean => {
    // 11 characters: 4 letters, '0', 6 alphanumeric
    const regex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    return regex.test(ifsc.trim().toUpperCase());
  },
  isValidUPI: (upi: string): boolean => {
    // standard user@bank pattern
    const regex = /^[\w.-]+@[\w.-]+$/;
    return regex.test(upi.trim());
  },
  isValidMobile: (mob: string): boolean => {
    const clean = mob.replace(/\D/g, "");
    return clean.length >= 10 && clean.length <= 13;
  },
  isValidEmail: (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }
};

// ============================================================================
// ROLE-BASED ACCESS CONTROL (RBAC) PERMISSION MATRIX
// ============================================================================
export const VENDOR_RBAC_PERMISSIONS = {
  VendorOwner: ["vendor:view", "vendor:edit", "branch:write", "bank:write", "documents:upload", "analytics:view", "contracts:sign"],
  VendorStaff: ["vendor:view", "branch:view", "analytics:view"],
  LajoAdmin: ["admin:vendors:view", "admin:vendors:write", "admin:documents:verify", "admin:commission:configure", "admin:contracts:write", "admin:compliance:audit"],
  LajoAuditor: ["admin:vendors:view", "admin:compliance:audit"]
};

// ============================================================================
// ENTERPRISE VENDOR & SUPPLIER ENGINE
// ============================================================================
export class VendorEcosystemSdk {
  private tenantId = "TENANT_LAJO_GLOBAL";

  // In-Memory Tables backing client persistence (Synced to localStorage)
  private KEYS = {
    VENDORS: "lajov2_vendors",
    DOCUMENTS: "lajov2_vendor_docs",
    BRANCHES: "lajov2_vendor_branches",
    CONTACTS: "lajov2_vendor_contacts",
    BANK_ACCOUNTS: "lajov2_vendor_bank_accounts",
    TAX_PROFILES: "lajov2_vendor_tax_profiles",
    COMMISSIONS: "lajov2_vendor_commissions",
    SETTLEMENTS: "lajov2_vendor_settlements",
    CONTRACTS: "lajov2_vendor_contracts",
    PERFORMANCE: "lajov2_vendor_perf",
    RATINGS: "lajov2_vendor_ratings",
    SERVICE_AREAS: "lajov2_vendor_service_areas",
    AUDIT_LOGS: "lajov2_vendor_audits",
    EVENTS_LOG: "lajov2_vendor_events_log",
  };

  constructor() {
    this.ensurePreseededData();
  }

  // Helper Methods
  private getList<T>(key: string): T[] {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  private saveList<T>(key: string, list: T[]): void {
    localStorage.setItem(key, JSON.stringify(list));
  }

  private generateUuid(): string {
    return "vnd-" + Math.random().toString(36).substring(2, 15);
  }

  // --- COMPONENT DATA ACCESSORS ---
  public getVendors(): VendorEntity[] { return this.getList<VendorEntity>(this.KEYS.VENDORS); }
  public getDocuments(): DocumentVerificationEntity[] { return this.getList<DocumentVerificationEntity>(this.KEYS.DOCUMENTS); }
  public getBranches(): VendorBranchEntity[] { return this.getList<VendorBranchEntity>(this.KEYS.BRANCHES); }
  public getContacts(): VendorContactEntity[] { return this.getList<VendorContactEntity>(this.KEYS.CONTACTS); }
  public getBankAccounts(): VendorBankAccountEntity[] { return this.getList<VendorBankAccountEntity>(this.KEYS.BANK_ACCOUNTS); }
  public getTaxProfiles(): TaxProfileEntity[] { return this.getList<TaxProfileEntity>(this.KEYS.TAX_PROFILES); }
  public getCommissions(): CommissionProfileEntity[] { return this.getList<CommissionProfileEntity>(this.KEYS.COMMISSIONS); }
  public getSettlements(): SettlementPreferenceEntity[] { return this.getList<SettlementPreferenceEntity>(this.KEYS.SETTLEMENTS); }
  public getContracts(): ContractEntity[] { return this.getList<ContractEntity>(this.KEYS.CONTRACTS); }
  public getPerformance(): VendorPerformanceEntity[] { return this.getList<VendorPerformanceEntity>(this.KEYS.PERFORMANCE); }
  public getRatings(): VendorRatingEntity[] { return this.getList<VendorRatingEntity>(this.KEYS.RATINGS); }
  public getServiceAreas(): ServiceAreaEntity[] { return this.getList<ServiceAreaEntity>(this.KEYS.SERVICE_AREAS); }
  public getAuditLogs(): VendorAuditLogEntity[] { return this.getList<VendorAuditLogEntity>(this.KEYS.AUDIT_LOGS); }
  public getPublishedEvents(): VendorDomainEvent[] { return this.getList<VendorDomainEvent>(this.KEYS.EVENTS_LOG); }

  // Publish Event
  private publishVendorEvent(event: VendorDomainEvent): void {
    const logs = this.getPublishedEvents();
    logs.unshift(event);
    this.saveList(this.KEYS.EVENTS_LOG, logs);

    // Dispatch notification to system notification queue
    platformSdk.queueNotification(
      "IN_APP",
      "admin@lajostore.io",
      "WHATSAPP_DELIVERY_CONFIRM", // Reusing a template safely or standard format
      {
        customerName: "Lajo Admin",
        orderId: `Vendor Event: ${event.eventName}`,
        courierName: `Vendor OS System - Target ID: ${(event as any).vendorId || "System"}`
      }
    );
  }

  // Create Audit Log
  public writeAuditLog(vendorId: string, performer: string, action: string, details: string): void {
    const audits = this.getAuditLogs();
    const newAudit: VendorAuditLogEntity = {
      id: "aud-" + Math.random().toString(36).substring(2, 11),
      vendorId,
      performedBy: performer,
      action,
      details,
      ipAddress: "127.0.0.1",
      createdAt: new Date().toISOString()
    };
    audits.unshift(newAudit);
    this.saveList(this.KEYS.AUDIT_LOGS, audits);
  }

  // ============================================================================
  // REGISTRATION & ONBOARDING SERVICE ENGINE (8-STEP WIZARD)
  // ============================================================================
  
  /**
   * Complete Registration Flow Wizard State Saver
   */
  public registerVendorWizard(wizardData: {
    // Step 1: Basic
    businessName: string;
    ownerName: string;
    mobile: string;
    email: string;
    // Step 2: Type
    businessType: SupportedBusinessType;
    // Step 3: Business info (GST & MSME)
    gstin: string;
    pan: string;
    msmeRegistrationNo?: string;
    tradeLicenseNo?: string;
    businessAddress: string; // Will create default branch
    // Step 4: Bank Details
    bankName: string;
    accountNumber: string;
    ifscCode: string;
    upiId?: string;
    paymentType: "NEFT" | "RTGS" | "UPI" | "IMPS";
    // Step 5: Categories Selection
    productCategories: string[];
    businessCategories: string[];
    servicesOffered: string[];
    // Step 6: Service Areas
    states: string[];
    cities: string[];
    pincodes: string[];
    // Step 7: Document Attachments
    documents: Array<{
      type: DocumentType;
      number: string;
      url: string;
      fileName: string;
    }>;
  }): { success: boolean; error?: string; vendorId?: string } {
    
    // Core Validations first
    if (!VENDOR_VALIDATION.isValidMobile(wizardData.mobile)) {
      return { success: false, error: "Invalid mobile number. Must be 10-13 digits." };
    }
    if (!VENDOR_VALIDATION.isValidEmail(wizardData.email)) {
      return { success: false, error: "Invalid email format." };
    }
    if (wizardData.gstin && !VENDOR_VALIDATION.isValidGSTIN(wizardData.gstin)) {
      return { success: false, error: "Invalid GSTIN format (e.g. 29AAAAA1111A1Z1)" };
    }
    if (wizardData.pan && !VENDOR_VALIDATION.isValidPAN(wizardData.pan)) {
      return { success: false, error: "Invalid PAN format (e.g. ABCDE1234F)" };
    }
    if (wizardData.ifscCode && !VENDOR_VALIDATION.isValidIFSC(wizardData.ifscCode)) {
      return { success: false, error: "Invalid bank IFSC Code (e.g. SBIN0000123)" };
    }

    const vendorId = this.generateUuid();

    // 1. Create Vendor Entity
    const vendors = this.getVendors();
    const newVendor: VendorEntity = {
      id: vendorId,
      tenantId: this.tenantId,
      businessName: wizardData.businessName,
      ownerName: wizardData.ownerName,
      mobile: wizardData.mobile,
      email: wizardData.email,
      businessType: wizardData.businessType,
      status: "Pending Approval", // Wizard submit routes immediately to Pending Approval
      productCategories: wizardData.productCategories,
      businessCategories: wizardData.businessCategories,
      servicesOffered: wizardData.servicesOffered,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: 1,
      isDeleted: false
    };
    vendors.push(newVendor);
    this.saveList(this.KEYS.VENDORS, vendors);

    // 2. Create Tax Profile
    const taxProfiles = this.getTaxProfiles();
    const taxProfile: TaxProfileEntity = {
      id: "tax-" + Math.random().toString(36).substring(2, 11),
      vendorId,
      gstin: wizardData.gstin || "NOT_DECLARED",
      pan: wizardData.pan || "NOT_DECLARED",
      msmeRegistrationNo: wizardData.msmeRegistrationNo,
      tradeLicenseNo: wizardData.tradeLicenseNo,
      taxExempt: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    };
    taxProfiles.push(taxProfile);
    this.saveList(this.KEYS.TAX_PROFILES, taxProfiles);

    // 3. Create Bank Account
    const bankAccounts = this.getBankAccounts();
    const bankAccount: VendorBankAccountEntity = {
      id: "bnk-" + Math.random().toString(36).substring(2, 11),
      vendorId,
      bankName: wizardData.bankName,
      accountNumber: wizardData.accountNumber,
      ifscCode: wizardData.ifscCode,
      upiId: wizardData.upiId,
      paymentType: wizardData.paymentType,
      isDefault: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    };
    bankAccounts.push(bankAccount);
    this.saveList(this.KEYS.BANK_ACCOUNTS, bankAccounts);

    // 4. Create Default Settlement Configuration
    const settlements = this.getSettlements();
    const settlementPref: SettlementPreferenceEntity = {
      id: "stl-" + Math.random().toString(36).substring(2, 11),
      vendorId,
      settlementCycle: "Weekly",
      bankAccountId: bankAccount.id,
      minimumPayoutAmount: 1000,
      reservePercentage: 5,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    };
    settlements.push(settlementPref);
    this.saveList(this.KEYS.SETTLEMENTS, settlements);

    // 5. Create Default Branch (HQ)
    const branches = this.getBranches();
    const primaryBranch: VendorBranchEntity = {
      id: "brh-" + Math.random().toString(36).substring(2, 11),
      vendorId,
      branchName: `${wizardData.businessName} HQ`,
      warehouseCode: `WH-${wizardData.businessName.substring(0, 3).toUpperCase()}-01`,
      addressLine1: wizardData.businessAddress,
      city: wizardData.cities[0] || "Unknown",
      state: wizardData.states[0] || "Unknown",
      district: wizardData.cities[0] || "Unknown",
      pincode: wizardData.pincodes[0] || "400001",
      managerName: wizardData.ownerName,
      managerPhone: wizardData.mobile,
      businessHours: "Mon-Sat: 09:00 - 18:00",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    };
    branches.push(primaryBranch);
    this.saveList(this.KEYS.BRANCHES, branches);

    // 6. Create Service Area Limits
    const serviceAreas = this.getServiceAreas();
    const newArea: ServiceAreaEntity = {
      id: "sva-" + Math.random().toString(36).substring(2, 11),
      vendorId,
      states: wizardData.states,
      cities: wizardData.cities,
      pincodes: wizardData.pincodes,
      radiusKm: 15,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    };
    serviceAreas.push(newArea);
    this.saveList(this.KEYS.SERVICE_AREAS, serviceAreas);

    // 7. Create Documents list
    const documents = this.getDocuments();
    wizardData.documents.forEach((doc) => {
      const newDoc: DocumentVerificationEntity = {
        id: "doc-" + Math.random().toString(36).substring(2, 11),
        vendorId,
        documentType: doc.type,
        documentNumber: doc.number,
        fileUrl: doc.url,
        fileName: doc.fileName,
        status: "Pending",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: 1,
        isDeleted: false
      };
      documents.push(newDoc);
    });
    this.saveList(this.KEYS.DOCUMENTS, documents);

    // 8. Create Default commission profile
    const commissions = this.getCommissions();
    const commProfile: CommissionProfileEntity = {
      id: "com-" + Math.random().toString(36).substring(2, 11),
      vendorId,
      type: "Percentage",
      baseValue: 10, // 10% base default commission for Lajo Store OS platform
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    };
    commissions.push(commProfile);
    this.saveList(this.KEYS.COMMISSIONS, commissions);

    // 9. Set Up Mock Contracts (SLA & Vendor Agreement)
    const contracts = this.getContracts();
    const defaultContract: ContractEntity = {
      id: "con-" + Math.random().toString(36).substring(2, 11),
      vendorId,
      agreementType: "Vendor Agreement",
      documentUrl: "https://documents.lajostore.io/templates/vendor_agreement_std.pdf",
      signedAt: new Date().toISOString(),
      commencementDate: new Date().toISOString(),
      expiryDate: new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString(), // 1 year validity
      renewalAlertSent: false,
      status: "Active",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    };
    contracts.push(defaultContract);
    this.saveList(this.KEYS.CONTRACTS, contracts);

    // 10. Generate Default Performance Index
    const performanceList = this.getPerformance();
    const defaultPerf: VendorPerformanceEntity = {
      id: "prf-" + Math.random().toString(36).substring(2, 11),
      vendorId,
      acceptanceRate: 100,
      cancellationRate: 0,
      returnRate: 0,
      fulfillmentSlaScore: 100,
      avgDispatchTimeHours: 12,
      avgRating: 5.0,
      totalRevenue: 0,
      growthRatePct: 0,
      updatedAt: new Date().toISOString()
    };
    performanceList.push(defaultPerf);
    this.saveList(this.KEYS.PERFORMANCE, performanceList);

    // Emit Events
    this.publishVendorEvent({
      eventId: "evt_" + Math.random().toString(36).substring(2, 11),
      eventName: "VendorRegistered",
      occurredOn: new Date().toISOString(),
      tenantId: this.tenantId,
      vendorId,
      businessName: wizardData.businessName,
      ownerName: wizardData.ownerName,
      mobile: wizardData.mobile
    });

    this.publishVendorEvent({
      eventId: "evt_" + Math.random().toString(36).substring(2, 11),
      eventName: "VendorSubmitted",
      occurredOn: new Date().toISOString(),
      tenantId: this.tenantId,
      vendorId,
      businessName: wizardData.businessName,
      submittedAt: new Date().toISOString()
    });

    this.writeAuditLog(vendorId, "Onboarding Wizard", "SUBMITTED", `Vendor ${wizardData.businessName} submitted successfully for approval.`);

    return { success: true, vendorId };
  }

  // ============================================================================
  // WORKFLOW & APPROVALS LAYER
  // ============================================================================
  
  public verifyDocument(docId: string, status: "Verified" | "Rejected", verifier: string, notes: string): boolean {
    const docs = this.getDocuments();
    const doc = docs.find(d => d.id === docId);
    if (!doc) return false;

    doc.status = status as any;
    doc.verifiedBy = verifier;
    doc.verifiedAt = new Date().toISOString();
    doc.verificationNotes = notes;
    doc.updatedAt = new Date().toISOString();
    doc.version += 1;

    this.saveList(this.KEYS.DOCUMENTS, docs);

    this.publishVendorEvent({
      eventId: "evt_" + Math.random().toString(36).substring(2, 11),
      eventName: "VendorDocumentVerified",
      occurredOn: new Date().toISOString(),
      tenantId: this.tenantId,
      vendorId: doc.vendorId,
      documentId: docId,
      documentType: doc.documentType,
      status,
      verifiedBy: verifier
    });

    this.writeAuditLog(doc.vendorId, verifier, `DOC_${status.toUpperCase()}`, `Document ${doc.documentType} number ${doc.documentNumber} verified as ${status}.`);
    return true;
  }

  public changeVendorStatus(vendorId: string, status: VendorStatus, adminName: string, reason?: string): boolean {
    const vendors = this.getVendors();
    const vendor = vendors.find(v => v.id === vendorId);
    if (!vendor) return false;

    vendor.status = status;
    vendor.updatedAt = new Date().toISOString();
    vendor.version += 1;
    this.saveList(this.KEYS.VENDORS, vendors);

    // Trigger specific domain events
    let eventName: any = "VendorProfileUpdated";
    if (status === "Approved") eventName = "VendorApproved";
    else if (status === "Rejected") eventName = "VendorRejected";
    else if (status === "Suspended") eventName = "VendorSuspended";

    this.publishVendorEvent({
      eventId: "evt_" + Math.random().toString(36).substring(2, 11),
      eventName,
      occurredOn: new Date().toISOString(),
      tenantId: this.tenantId,
      vendorId,
      ...(status === "Approved" ? { approvedBy: adminName, approvedAt: new Date().toISOString() } : {}),
      ...(status === "Rejected" ? { rejectedBy: adminName, reason: reason || "Compliance Audit Fail" } : {}),
      ...(status === "Suspended" ? { suspendedBy: adminName, reason: reason || "Policy Breach" } : {}),
    } as any);

    this.writeAuditLog(vendorId, adminName, `STATUS_${status.toUpperCase()}`, `Vendor status changed to ${status}. Reason: ${reason || "N/A"}`);
    return true;
  }

  // ============================================================================
  // DIRECTORY / RECORD WRITERS (CRUD SERVICES)
  // ============================================================================
  
  public addBranch(branch: Omit<VendorBranchEntity, "id" | "createdAt" | "updatedAt" | "isDeleted">): VendorBranchEntity {
    const branches = this.getBranches();
    const newBranch: VendorBranchEntity = {
      ...branch,
      id: "brh-" + Math.random().toString(36).substring(2, 11),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    };
    branches.push(newBranch);
    this.saveList(this.KEYS.BRANCHES, branches);

    this.publishVendorEvent({
      eventId: "evt_" + Math.random().toString(36).substring(2, 11),
      eventName: "VendorBranchAdded",
      occurredOn: new Date().toISOString(),
      tenantId: this.tenantId,
      vendorId: branch.vendorId,
      branchId: newBranch.id,
      branchName: branch.branchName
    });

    this.writeAuditLog(branch.vendorId, "Manager UI", "BRANCH_ADDED", `Branch ${branch.branchName} added with warehouse mapping.`);
    return newBranch;
  }

  public addContact(contact: Omit<VendorContactEntity, "id" | "createdAt" | "updatedAt" | "isDeleted">): VendorContactEntity {
    const contacts = this.getContacts();
    const newContact: VendorContactEntity = {
      ...contact,
      id: "con-" + Math.random().toString(36).substring(2, 11),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    };
    contacts.push(newContact);
    this.saveList(this.KEYS.CONTACTS, contacts);
    this.writeAuditLog(contact.vendorId, "Manager UI", "CONTACT_ADDED", `Contact ${contact.name} (${contact.role}) added.`);
    return newContact;
  }

  public addBankAccount(account: Omit<VendorBankAccountEntity, "id" | "createdAt" | "updatedAt" | "isDeleted">): VendorBankAccountEntity {
    const accounts = this.getBankAccounts();
    const newAccount: VendorBankAccountEntity = {
      ...account,
      id: "bnk-" + Math.random().toString(36).substring(2, 11),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDeleted: false
    };
    accounts.push(newAccount);
    this.saveList(this.KEYS.BANK_ACCOUNTS, accounts);
    this.writeAuditLog(account.vendorId, "Manager UI", "BANK_ADDED", `Bank Account ${account.accountNumber} with IFSC ${account.ifscCode} added.`);
    return newAccount;
  }

  public updateCommissionProfile(vendorId: string, type: any, baseValue: number, rulesJsonb?: string): void {
    const comms = this.getCommissions();
    const comm = comms.find(c => c.vendorId === vendorId);
    if (comm) {
      comm.type = type;
      comm.baseValue = baseValue;
      comm.rulesJsonb = rulesJsonb;
      comm.updatedAt = new Date().toISOString();
    } else {
      comms.push({
        id: "com-" + Math.random().toString(36).substring(2, 11),
        vendorId,
        type,
        baseValue,
        rulesJsonb,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isDeleted: false
      });
    }
    this.saveList(this.KEYS.COMMISSIONS, comms);
    this.writeAuditLog(vendorId, "Admin Panel", "COMMISSION_UPDATED", `Commission profile set to ${type} with value ${baseValue}.`);
  }

  public addRating(vendorId: string, score: number, reviewer: string, text: string, type: "Customer" | "Business" | "Internal" = "Customer"): void {
    const ratings = this.getRatings();
    const newRating: VendorRatingEntity = {
      id: "rat-" + Math.random().toString(36).substring(2, 11),
      vendorId,
      ratingType: type,
      score,
      reviewerName: reviewer,
      reviewerId: "rev-" + Math.random().toString(36).substring(2, 6),
      feedbackText: text,
      isManuallyReviewed: false,
      createdAt: new Date().toISOString()
    };
    ratings.push(newRating);
    this.saveList(this.KEYS.RATINGS, ratings);

    // Recompute performance average rating live
    const performanceList = this.getPerformance();
    const perf = performanceList.find(p => p.vendorId === vendorId);
    if (perf) {
      const vendorRatings = ratings.filter(r => r.vendorId === vendorId);
      const totalScore = vendorRatings.reduce((sum, curr) => sum + curr.score, 0);
      perf.avgRating = parseFloat((totalScore / vendorRatings.length).toFixed(2));
      perf.updatedAt = new Date().toISOString();
      this.saveList(this.KEYS.PERFORMANCE, performanceList);
    }
  }

  // ============================================================================
  // SEED / PRE-DECLARED STATIC DATABASE RECORDS
  // ============================================================================
  private ensurePreseededData(): void {
    if (localStorage.getItem("lajo_production_mode") === "true") {
      return;
    }
    // If vendors table is empty, preseed some highly professional vendors representing different roles
    if (this.getList<VendorEntity>(this.KEYS.VENDORS).length === 0) {
      const v1 = "vnd-pre-001";
      const v2 = "vnd-pre-002";
      const v3 = "vnd-pre-003";

      const vendors: VendorEntity[] = [
        {
          id: v1,
          tenantId: this.tenantId,
          businessName: "Lajo Central Agriculture Millers",
          ownerName: "Devanand Joshi",
          mobile: "9876543211",
          email: "procurement@lajomillers.in",
          businessType: "Manufacturer",
          status: "Approved",
          productCategories: ["Grains", "Organic Pulses", "Flours"],
          businessCategories: ["Agro-Processing", "Staple Groceries"],
          servicesOffered: ["Bulk Packing", "Moisture Assay Testing"],
          createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString(),
          updatedAt: new Date().toISOString(),
          version: 1,
          isDeleted: false
        },
        {
          id: v2,
          tenantId: this.tenantId,
          businessName: "Matrix Super Logistics Hub",
          ownerName: "Sanjay Singhal",
          mobile: "9123456780",
          email: "partner@matrixlogistics.co.in",
          businessType: "Service Provider",
          status: "Pending Approval",
          productCategories: ["Delivery Accessories", "Stickers & Scanners"],
          businessCategories: ["SaaS Delivery Nodes", "Cold Chain Services"],
          servicesOffered: ["Same Day Routing", "Hub Cross-docking"],
          createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
          updatedAt: new Date().toISOString(),
          version: 1,
          isDeleted: false
        },
        {
          id: v3,
          tenantId: this.tenantId,
          businessName: "Hindustan FMCG Importers",
          ownerName: "Meeta Lakhani",
          mobile: "9555121288",
          email: "onboarding@hindustanfmcg.com",
          businessType: "Importer",
          status: "Documents Required",
          productCategories: ["Gourmet Spices", "Imported Dairy"],
          businessCategories: ["Global Delicacies", "Packaged Snacks"],
          servicesOffered: ["Customs Warehousing"],
          createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
          updatedAt: new Date().toISOString(),
          version: 1,
          isDeleted: false
        }
      ];
      this.saveList(this.KEYS.VENDORS, vendors);

      // Preseed branches
      const branches: VendorBranchEntity[] = [
        {
          id: "brh-p1",
          vendorId: v1,
          branchName: "Joshi Milling Plant 01",
          warehouseCode: "WH-JSH-MILL-01",
          addressLine1: "Plot 44, GIDC Agro Estate",
          city: "Pune",
          state: "Maharashtra",
          district: "Pune",
          pincode: "411001",
          managerName: "Devanand Joshi",
          managerPhone: "9876543211",
          businessHours: "Mon-Sat: 08:00 - 20:00",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isDeleted: false
        },
        {
          id: "brh-p2",
          vendorId: v1,
          branchName: "Mumbai Staple Warehouse",
          warehouseCode: "WH-JSH-BOM-02",
          addressLine1: "Section 3, APMC Market 2",
          city: "Mumbai",
          state: "Maharashtra",
          district: "Mumbai",
          pincode: "400703",
          managerName: "Milind Deshmukh",
          managerPhone: "9820011220",
          businessHours: "Mon-Sat: 09:00 - 18:00",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isDeleted: false
        },
        {
          id: "brh-p3",
          vendorId: v2,
          branchName: "Matrix HQ",
          warehouseCode: "WH-MTRX-DEL-01",
          addressLine1: "Phase II, Okhla Industrial Area",
          city: "Delhi",
          state: "Delhi",
          district: "South Delhi",
          pincode: "110020",
          managerName: "Sanjay Singhal",
          managerPhone: "9123456780",
          businessHours: "24/7 Logistics Grid",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isDeleted: false
        }
      ];
      this.saveList(this.KEYS.BRANCHES, branches);

      // Preseed contacts
      const contacts: VendorContactEntity[] = [
        { id: "cnt-p1", vendorId: v1, name: "Harish Joshi", role: "Sales", phone: "9876543213", email: "sales@lajomillers.in", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), isDeleted: false },
        { id: "cnt-p2", vendorId: v1, name: "Suresh Prabhu", role: "Accounts", phone: "9876543214", email: "finance@lajomillers.in", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), isDeleted: false },
        { id: "cnt-p3", vendorId: v2, name: "Anita Sinha", role: "Support", phone: "9123456782", email: "ops@matrixlogistics.co.in", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), isDeleted: false }
      ];
      this.saveList(this.KEYS.CONTACTS, contacts);

      // Preseed bank accounts
      const bankAccounts: VendorBankAccountEntity[] = [
        { id: "bnk-p1", vendorId: v1, bankName: "State Bank of India", accountNumber: "10029192839", ifscCode: "SBIN0001043", upiId: "lajomillers@sbi", paymentType: "RTGS", isDefault: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), isDeleted: false },
        { id: "bnk-p2", vendorId: v2, bankName: "HDFC Bank Ltd", accountNumber: "502000219218", ifscCode: "HDFC0000085", upiId: "matrixlogistics@hdfc", paymentType: "IMPS", isDefault: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), isDeleted: false }
      ];
      this.saveList(this.KEYS.BANK_ACCOUNTS, bankAccounts);

      // Preseed documents
      const docs: DocumentVerificationEntity[] = [
        { id: "doc-p1", vendorId: v1, documentType: "GST", documentNumber: "27AAAAA1111A1Z1", fileUrl: "https://documents.lajostore.io/proofs/gstin_27_certified.pdf", fileName: "gstin_verified.pdf", status: "Verified", verifiedBy: "Lajo Admin Chief", verifiedAt: new Date().toISOString(), expiryDate: "2030-12-31T23:59:59Z", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), version: 1, isDeleted: false },
        { id: "doc-p2", vendorId: v1, documentType: "PAN", documentNumber: "AAAAA1111A", fileUrl: "https://documents.lajostore.io/proofs/pan_certified.pdf", fileName: "pan_verified.pdf", status: "Verified", verifiedBy: "Lajo Admin Chief", verifiedAt: new Date().toISOString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), version: 1, isDeleted: false },
        { id: "doc-p3", vendorId: v2, documentType: "GST", documentNumber: "07BBBBB2222B2Z2", fileUrl: "https://documents.lajostore.io/proofs/gst_matrix.pdf", fileName: "matrix_gst.pdf", status: "Pending", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), version: 1, isDeleted: false }
      ];
      this.saveList(this.KEYS.DOCUMENTS, docs);

      // Preseed performance matrix
      const performanceList: VendorPerformanceEntity[] = [
        { vendorId: v1, id: "prf-p1", acceptanceRate: 99.4, cancellationRate: 0.2, returnRate: 1.1, fulfillmentSlaScore: 98.5, avgDispatchTimeHours: 3.5, avgRating: 4.8, totalRevenue: 1850000.00, growthRatePct: 24.2, updatedAt: new Date().toISOString() },
        { vendorId: v2, id: "prf-p2", acceptanceRate: 94.0, cancellationRate: 3.5, returnRate: 0.0, fulfillmentSlaScore: 92.0, avgDispatchTimeHours: 8.2, avgRating: 4.1, totalRevenue: 340000.00, growthRatePct: 11.5, updatedAt: new Date().toISOString() },
        { vendorId: v3, id: "prf-p3", acceptanceRate: 100.0, cancellationRate: 0.0, returnRate: 4.5, fulfillmentSlaScore: 100.0, avgDispatchTimeHours: 24.0, avgRating: 5.0, totalRevenue: 0.0, growthRatePct: 0.0, updatedAt: new Date().toISOString() }
      ];
      this.saveList(this.KEYS.PERFORMANCE, performanceList);

      // Preseed some historical audit logs
      const audits: VendorAuditLogEntity[] = [
        { id: "aud-p1", vendorId: v1, performedBy: "Lajo Onboarding Bot", action: "ONBOARDED", details: "Onboarded Millers HQ via bulk procurement script.", createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString() },
        { id: "aud-p2", vendorId: v1, performedBy: "Lajo Admin Chief", action: "DOC_VERIFIED", details: "GST & PAN documents verified manually during compliance pass.", createdAt: new Date(Date.now() - 29 * 24 * 3600 * 1000).toISOString() },
        { id: "aud-p3", vendorId: v1, performedBy: "Lajo Admin Chief", action: "STATUS_APPROVED", details: "Activated vendor fully. Contract signed standard tier commission.", createdAt: new Date(Date.now() - 29 * 24 * 3600 * 1000).toISOString() }
      ];
      this.saveList(this.KEYS.AUDIT_LOGS, audits);

      // Preseed Tax profile
      const taxProfiles: TaxProfileEntity[] = [
        { id: "tax-p1", vendorId: v1, gstin: "27AAAAA1111A1Z1", pan: "AAAAA1111A", msmeRegistrationNo: "UDYAM-MH-12-002182", tradeLicenseNo: "TL-PUNE-2026-90", taxExempt: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), isDeleted: false },
        { id: "tax-p2", vendorId: v2, gstin: "07BBBBB2222B2Z2", pan: "BBBBB2222B", taxExempt: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), isDeleted: false }
      ];
      this.saveList(this.KEYS.TAX_PROFILES, taxProfiles);

      // Preseed Commission profiles
      const commissions: CommissionProfileEntity[] = [
        { id: "com-p1", vendorId: v1, type: "Percentage", baseValue: 5, rulesJsonb: JSON.stringify({ categoryRules: { grains: 3, flours: 4.5 } }), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), isDeleted: false },
        { id: "com-p2", vendorId: v2, type: "Fixed", baseValue: 150, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), isDeleted: false }
      ];
      this.saveList(this.KEYS.COMMISSIONS, commissions);

      // Preseed service areas
      const serviceAreas: ServiceAreaEntity[] = [
        { id: "sva-p1", vendorId: v1, states: ["Maharashtra", "Gujarat"], cities: ["Mumbai", "Pune", "Ahmedabad"], pincodes: ["400001", "400703", "411001"], radiusKm: 50, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), isDeleted: false },
        { id: "sva-p2", vendorId: v2, states: ["Delhi NCR"], cities: ["Delhi", "Noida", "Gurugram"], pincodes: ["110020", "110001"], radiusKm: 15, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), isDeleted: false }
      ];
      this.saveList(this.KEYS.SERVICE_AREAS, serviceAreas);

      // Preseed contracts
      const contracts: ContractEntity[] = [
        { id: "con-p1", vendorId: v1, agreementType: "Vendor Agreement", documentUrl: "https://documents.lajostore.io/contracts/ Joshi_Mill_2026.pdf", signedAt: new Date(Date.now() - 29 * 24 * 3600 * 1000).toISOString(), commencementDate: new Date(Date.now() - 29 * 24 * 3600 * 1000).toISOString(), expiryDate: new Date(Date.now() + 336 * 24 * 3600 * 1000).toISOString(), renewalAlertSent: false, status: "Active", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), isDeleted: false },
        { id: "con-p2", vendorId: v2, agreementType: "SLA", documentUrl: "https://documents.lajostore.io/contracts/Matrix_SLA_90.pdf", signedAt: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(), commencementDate: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(), expiryDate: new Date(Date.now() + 86 * 24 * 3600 * 1000).toISOString(), renewalAlertSent: false, status: "Active", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), isDeleted: false }
      ];
      this.saveList(this.KEYS.CONTRACTS, contracts);

      // Preseed some client-side rating entities
      const ratings: VendorRatingEntity[] = [
        { id: "rat-p1", vendorId: v1, ratingType: "Business", score: 5, reviewerName: "Lajo Central Bakeries", reviewerId: "rev-101", feedbackText: "Exceptional grain consistency and moisture assay reporting.", isManuallyReviewed: true, reviewedBy: "Lajo Admin Chief", createdAt: new Date().toISOString() },
        { id: "rat-p2", vendorId: v1, ratingType: "Customer", score: 4, reviewerName: "Rohan K.", reviewerId: "rev-202", feedbackText: "Fabulous packaging but delivery branch had slight delay.", isManuallyReviewed: false, createdAt: new Date().toISOString() }
      ];
      this.saveList(this.KEYS.RATINGS, ratings);
    }
  }
}

// Global Singleton Export for Vendor Engine Ecosystem
export const vendorEcosystemSdk = new VendorEcosystemSdk();
