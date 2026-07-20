/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type VendorStatus =
  | "Draft"
  | "Pending Approval"
  | "Documents Required"
  | "Approved"
  | "Rejected"
  | "Suspended";

export type SupportedBusinessType =
  | "Manufacturer"
  | "Brand Owner"
  | "Importer"
  | "Exporter"
  | "Super Distributor"
  | "Distributor"
  | "Wholesaler"
  | "Retail Supplier"
  | "Marketplace Seller"
  | "Dropship Supplier"
  | "Service Provider"
  | "Franchise"
  | "OEM Partner"
  | "White Label Partner";

export type DocumentType =
  | "GST"
  | "PAN"
  | "Aadhaar"
  | "Trade License"
  | "FSSAI"
  | "Drug License"
  | "MSME"
  | "ISO"
  | "Other Custom";

export type DocumentStatus = "Pending" | "Verified" | "Rejected" | "Expired";

export interface VendorEntity {
  id: string; // UUID Primary Key
  tenantId: string; // Tenant Isolation
  businessName: string;
  ownerName: string;
  mobile: string;
  email: string;
  businessType: SupportedBusinessType;
  status: VendorStatus;
  productCategories: string[]; // Selected product categories
  businessCategories: string[]; // Selected business domains
  servicesOffered: string[]; // Selected services
  createdAt: string;
  updatedAt: string;
  version: number; // Optimistic locking
  isDeleted: boolean; // Soft delete
}

export interface DocumentVerificationEntity {
  id: string; // UUID Primary Key
  vendorId: string; // REFERENCES VendorEntity.id
  documentType: DocumentType;
  documentNumber: string;
  fileUrl: string;
  fileName: string;
  status: DocumentStatus;
  verificationNotes?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  expiryDate?: string;
  createdAt: string;
  updatedAt: string;
  version: number;
  isDeleted: boolean;
}

export interface VendorBranchEntity {
  id: string; // UUID Primary Key
  vendorId: string;
  branchName: string;
  warehouseCode?: string; // Warehouse Mapping
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  district: string;
  pincode: string;
  managerName: string;
  managerPhone: string;
  businessHours: string; // JSON string or text e.g., "Mon-Sat: 09:00 - 18:00"
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
}

export interface VendorContactEntity {
  id: string; // UUID Primary Key
  vendorId: string;
  name: string;
  role: "Owner" | "Sales" | "Accounts" | "Support" | "Warehouse" | "Purchase";
  phone: string;
  email: string;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
}

export interface VendorBankAccountEntity {
  id: string; // UUID Primary Key
  vendorId: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  upiId?: string;
  paymentType: "NEFT" | "RTGS" | "UPI" | "IMPS";
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
}

export interface TaxProfileEntity {
  id: string; // UUID Primary Key
  vendorId: string;
  gstin: string;
  pan: string;
  msmeRegistrationNo?: string;
  tradeLicenseNo?: string;
  fssaiLicenseNo?: string;
  drugLicenseNo?: string;
  isoCertificateNo?: string;
  taxExempt: boolean;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
}

export interface CommissionProfileEntity {
  id: string; // UUID Primary Key
  vendorId: string;
  type: "Percentage" | "Fixed" | "Category Wise" | "Brand Wise" | "Product Wise" | "Campaign Wise";
  baseValue: number; // percentage (e.g. 10 for 10%) or fixed amount (e.g. 50 INR)
  rulesJsonb?: string; // JSON configuration for Category/Product wise rules
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
}

export interface SettlementPreferenceEntity {
  id: string; // UUID Primary Key
  vendorId: string;
  settlementCycle: "Daily" | "Weekly" | "Bi-Weekly" | "Monthly" | "Instant";
  bankAccountId: string; // REFERENCES VendorBankAccountEntity.id
  minimumPayoutAmount: number;
  reservePercentage: number; // Rolling reserve for returns
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
}

export interface ContractEntity {
  id: string; // UUID Primary Key
  vendorId: string;
  agreementType: "Vendor Agreement" | "Commission Agreement" | "Pricing Agreement" | "SLA";
  documentUrl: string;
  signedAt: string;
  commencementDate: string;
  expiryDate: string;
  renewalAlertSent: boolean;
  status: "Draft" | "Active" | "Expired" | "Terminated";
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
}

export interface VendorPerformanceEntity {
  id: string; // UUID Primary Key
  vendorId: string;
  acceptanceRate: number; // e.g., 98.5 (Percentage)
  cancellationRate: number; // e.g., 1.2 (Percentage)
  returnRate: number; // e.g., 2.4 (Percentage)
  fulfillmentSlaScore: number; // e.g., 95.0 (Percentage)
  avgDispatchTimeHours: number; // e.g., 4.2 hours
  avgRating: number; // e.g., 4.7
  totalRevenue: number; // e.g., 1250000.00
  growthRatePct: number; // e.g., 15.5
  updatedAt: string;
}

export interface VendorRatingEntity {
  id: string; // UUID Primary Key
  vendorId: string;
  ratingType: "Customer" | "Business" | "Internal";
  score: number; // 1 to 5
  reviewerName: string;
  reviewerId: string;
  feedbackText: string;
  isManuallyReviewed: boolean;
  reviewedBy?: string;
  createdAt: string;
}

export interface ServiceAreaEntity {
  id: string; // UUID Primary Key
  vendorId: string;
  states: string[];
  cities: string[];
  pincodes: string[];
  radiusKm?: number;
  polygonCoordinatesJson?: string; // Multi-point JSON list
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
}

export interface VendorAuditLogEntity {
  id: string; // UUID Primary Key
  vendorId: string;
  performedBy: string;
  action: string;
  details: string;
  ipAddress?: string;
  createdAt: string;
}
