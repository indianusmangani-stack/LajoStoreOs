/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AccountType = "Personal" | "Business" | "Organization";

export type UserRole =
  | "Customer"
  | "Business User"
  | "Vendor"
  | "Employee"
  | "Delivery Partner"
  | "Marketing Partner"
  | "Administrator";

export type BusinessType =
  | "Retailer"
  | "Wholesaler"
  | "Distributor"
  | "Super Distributor"
  | "Manufacturer"
  | "Franchise"
  | "Service Provider";

export type AccountStatus = "Active" | "Pending" | "Suspended" | "Blocked" | "Archived";

export interface IdentityEntity {
  id: string; // UUID Primary Key
  mobileNumber: string;
  email?: string;
  roles: UserRole[];
  activeRole: UserRole;
  tenantId: string;
  accessibleBranches: string[]; // List of Branch IDs
  accessibleStores: string[]; // List of Store IDs
  createdAt: string;
  updatedAt: string;
  version: number; // Optimistic locking
  isDeleted: boolean; // Soft delete
}

export interface ProfileEntity {
  id: string; // Matches Identity UUID
  name: string;
  displayName?: string;
  avatarUrl?: string;
  gender?: "Male" | "Female" | "Other" | "Prefer Not to Say";
  dob?: string; // YYYY-MM-DD
  businessName?: string;
  gstin?: string;
  pan?: string;
  metadata: Record<string, any>; // JSONB metadata
  createdAt: string;
  updatedAt: string;
}

export interface BusinessAccountEntity {
  id: string; // UUID Primary Key
  identityId: string; // REFERENCES Identity
  businessName: string;
  businessType: BusinessType;
  registrationNumber?: string;
  gstin?: string;
  pan?: string;
  creditLimit: number;
  creditTermDays: number;
  assignedManagerId?: string;
  tenantId: string;
  version: number;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export type AddressType = "Home" | "Office" | "Billing" | "Shipping" | "Warehouse";

export interface AddressEntity {
  id: string; // UUID Primary Key
  identityId: string; // REFERENCES Identity
  type: AddressType;
  isDefault: boolean;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  latitude?: number;
  longitude?: number;
  isServiceZoneValid: boolean;
  version: number;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ContactEntity {
  id: string; // UUID Primary Key
  identityId: string; // REFERENCES Identity
  primaryMobile: string;
  secondaryMobile?: string;
  email?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  createdAt: string;
  updatedAt: string;
}

export type CustomerGroupName = "Retail" | "VIP" | "Wholesale" | "Distributor" | "Corporate";

export interface CustomerGroupEntity {
  id: string; // UUID
  name: CustomerGroupName;
  description: string;
  discountPercentage: number;
  minimumMonthlySpend: number;
  tenantId: string;
  version: number;
  isDeleted: boolean;
  createdAt: string;
}

export interface LoyaltyProfileEntity {
  id: string; // Matches Identity UUID
  currentPoints: number;
  lifetimePoints: number;
  tier: "Bronze" | "Silver" | "Gold" | "Platinum";
  expiryRules: string; // Expiry Policy details
  tenantId: string;
  updatedAt: string;
}

export interface RewardProfileEntity {
  id: string; // Matches Identity UUID
  rewardBalance: number;
  rewardHistory: Array<{
    transactionId: string;
    pointsDelta: number;
    description: string;
    date: string;
  }>;
}

export interface ReferralEntity {
  id: string; // UUID
  identityId: string; // Referral Owner
  referralCode: string;
  referralLink: string;
  inviteHistory: Array<{
    invitedEmailOrMobile: string;
    status: "Pending" | "Joined" | "RewardPending" | "Completed";
    joinedIdentityId?: string;
    date: string;
  }>;
  createdAt: string;
}

export interface FavoritesEntity {
  id: string; // Matches Identity UUID
  favoriteProducts: string[]; // List of Product IDs
  favoriteStores: string[]; // List of Store IDs
  favoriteVendors: string[]; // List of Vendor IDs
  updatedAt: string;
}

export interface SavedListEntity {
  id: string; // UUID
  identityId: string;
  listName: string;
  listType: "Shopping" | "Business Purchase";
  items: Array<{
    productId: string;
    sku: string;
    quantity: number;
    addedAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface CommunicationPreferenceEntity {
  id: string; // Matches Identity UUID
  smsEnabled: boolean;
  emailEnabled: boolean;
  whatsAppEnabled: boolean;
  pushEnabled: boolean;
  inAppEnabled: boolean;
  updatedAt: string;
}

export interface ConsentEntity {
  id: string; // UUID
  identityId: string;
  termsAccepted: boolean;
  termsAcceptedAt?: string;
  privacyAccepted: boolean;
  privacyAcceptedAt?: string;
  marketingConsent: boolean;
  marketingConsentAt?: string;
  dataProcessingConsent: boolean;
  dataProcessingConsentAt?: string;
  auditTrail: Array<{
    action: string;
    timestamp: string;
    ipAddress?: string;
  }>;
}

export interface PrivacyEntity {
  id: string; // Matches Identity UUID
  dataRetentionStatus: "Active" | "Retained" | "DeactivationPending" | "Deactivated" | "DeletionPending";
  deleteRequestedAt?: string;
  exportRequestedAt?: string;
  isDataAnonymized: boolean;
  lastRetentionAuditDate: string;
}

export interface AccountStatusEntity {
  id: string; // Matches Identity UUID
  status: AccountStatus;
  statusNotes?: string;
  updatedBy: string;
  updatedAt: string;
}

// Validation Rules Map
export const CUSTOMER_VALIDATION_RULES = {
  mobileNumber: {
    pattern: /^[6-9]\d{9}$/,
    message: "Mobile number must be a valid 10-digit Indian mobile number starting with 6-9.",
  },
  email: {
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: "Must be a valid email address.",
  },
  gstin: {
    pattern: /^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}$/,
    message: "Must be a valid 15-character Indian GSTIN format.",
  },
  pan: {
    pattern: /^[A-Z]{5}\d{4}[A-Z]{1}$/,
    message: "Must be a valid 10-character alphanumeric Indian PAN format.",
  },
  pincode: {
    pattern: /^\d{6}$/,
    message: "Pincode must be a valid 6-digit Indian postal code.",
  },
};

// RBAC Permissions Matrix
export const CUSTOMER_PERMISSION_MATRIX = {
  "Super Admin": {
    canViewAll: true,
    canCreateIdentity: true,
    canUpdateIdentity: true,
    canDeleteIdentity: true,
    canChangeStatus: true,
    canProcessPrivacy: true,
  },
  "HR Manager": {
    canViewAll: true,
    canCreateIdentity: true,
    canUpdateIdentity: true,
    canDeleteIdentity: false,
    canChangeStatus: true,
    canProcessPrivacy: false,
  },
  "Finance Director": {
    canViewAll: true,
    canCreateIdentity: false,
    canUpdateIdentity: true,
    canDeleteIdentity: false,
    canChangeStatus: false,
    canProcessPrivacy: false,
  },
  "Standard Employee": {
    canViewAll: true,
    canCreateIdentity: false,
    canUpdateIdentity: false,
    canDeleteIdentity: false,
    canChangeStatus: false,
    canProcessPrivacy: false,
  },
  "Customer": {
    canViewAll: false,
    canCreateIdentity: false,
    canUpdateIdentity: false,
    canDeleteIdentity: false,
    canChangeStatus: false,
    canProcessPrivacy: false,
  }
};
