/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  IdentityEntity,
  ProfileEntity,
  BusinessAccountEntity,
  AddressEntity,
  ContactEntity,
  CustomerGroupEntity,
  LoyaltyProfileEntity,
  RewardProfileEntity,
  ReferralEntity,
  FavoritesEntity,
  SavedListEntity,
  CommunicationPreferenceEntity,
  ConsentEntity,
  PrivacyEntity,
  AccountStatusEntity,
  UserRole,
  BusinessType,
  AddressType,
  AccountStatus,
  CustomerGroupName,
  CUSTOMER_VALIDATION_RULES,
} from "../domain/customerTypes";

import {
  CustomerCreatedEvent,
  CustomerUpdatedEvent,
  AddressAddedEvent,
  AddressUpdatedEvent,
  CustomerActivatedEvent,
  CustomerSuspendedEvent,
  LoyaltyProfileCreatedEvent,
  ReferralRegisteredEvent,
  PreferenceUpdatedEvent,
  ConsentUpdatedEvent,
} from "../domain/customerEvents";

export class CustomerIdentitySdk {
  private tenantId = "TENANT_LAJO_GLOBAL";

  // Cache keys for localStorage
  private KEYS = {
    IDENTITIES: "lajo_customer_identities",
    PROFILES: "lajo_customer_profiles",
    BUSINESSES: "lajo_customer_businesses",
    ADDRESSES: "lajo_customer_addresses",
    CONTACTS: "lajo_customer_contacts",
    GROUPS: "lajo_customer_groups",
    LOYALTY: "lajo_customer_loyalty",
    REWARDS: "lajo_customer_rewards",
    REFERRALS: "lajo_customer_referrals",
    FAVORITES: "lajo_customer_favorites",
    SAVED_LISTS: "lajo_customer_saved_lists",
    PREFERENCES: "lajo_customer_preferences",
    CONSENTS: "lajo_customer_consents",
    PRIVACY: "lajo_customer_privacy",
    STATUSES: "lajo_customer_statuses",
    EVENTS_OUTBOX: "lajo_customer_events_outbox",
    API_LOGS: "lajo_customer_api_logs",
  };

  constructor() {
    this.ensurePreseededData();
  }

  // --- PERSISTENCE UTILITIES ---
  private getItem<T>(key: string, defaultValue: T): T {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  private setItem<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  // --- REPOSITORIES (GETTERS / SETTERS) ---
  public getIdentities(): IdentityEntity[] {
    return this.getItem<IdentityEntity[]>(this.KEYS.IDENTITIES, []);
  }

  public saveIdentities(data: IdentityEntity[]): void {
    this.setItem(this.KEYS.IDENTITIES, data);
  }

  public getProfiles(): ProfileEntity[] {
    return this.getItem<ProfileEntity[]>(this.KEYS.PROFILES, []);
  }

  public saveProfiles(data: ProfileEntity[]): void {
    this.setItem(this.KEYS.PROFILES, data);
  }

  public getBusinesses(): BusinessAccountEntity[] {
    return this.getItem<BusinessAccountEntity[]>(this.KEYS.BUSINESSES, []);
  }

  public saveBusinesses(data: BusinessAccountEntity[]): void {
    this.setItem(this.KEYS.BUSINESSES, data);
  }

  public getAddresses(): AddressEntity[] {
    return this.getItem<AddressEntity[]>(this.KEYS.ADDRESSES, []);
  }

  public saveAddresses(data: AddressEntity[]): void {
    this.setItem(this.KEYS.ADDRESSES, data);
  }

  public getContacts(): ContactEntity[] {
    return this.getItem<ContactEntity[]>(this.KEYS.CONTACTS, []);
  }

  public saveContacts(data: ContactEntity[]): void {
    this.setItem(this.KEYS.CONTACTS, data);
  }

  public getGroups(): CustomerGroupEntity[] {
    return this.getItem<CustomerGroupEntity[]>(this.KEYS.GROUPS, []);
  }

  public saveGroups(data: CustomerGroupEntity[]): void {
    this.setItem(this.KEYS.GROUPS, data);
  }

  public getLoyaltyProfiles(): LoyaltyProfileEntity[] {
    return this.getItem<LoyaltyProfileEntity[]>(this.KEYS.LOYALTY, []);
  }

  public saveLoyaltyProfiles(data: LoyaltyProfileEntity[]): void {
    this.setItem(this.KEYS.LOYALTY, data);
  }

  public getRewardProfiles(): RewardProfileEntity[] {
    return this.getItem<RewardProfileEntity[]>(this.KEYS.REWARDS, []);
  }

  public saveRewardProfiles(data: RewardProfileEntity[]): void {
    this.setItem(this.KEYS.REWARDS, data);
  }

  public getReferrals(): ReferralEntity[] {
    return this.getItem<ReferralEntity[]>(this.KEYS.REFERRALS, []);
  }

  public saveReferrals(data: ReferralEntity[]): void {
    this.setItem(this.KEYS.REFERRALS, data);
  }

  public getFavorites(): FavoritesEntity[] {
    return this.getItem<FavoritesEntity[]>(this.KEYS.FAVORITES, []);
  }

  public saveFavorites(data: FavoritesEntity[]): void {
    this.setItem(this.KEYS.FAVORITES, data);
  }

  public getSavedLists(): SavedListEntity[] {
    return this.getItem<SavedListEntity[]>(this.KEYS.SAVED_LISTS, []);
  }

  public saveSavedLists(data: SavedListEntity[]): void {
    this.setItem(this.KEYS.SAVED_LISTS, data);
  }

  public getPreferences(): CommunicationPreferenceEntity[] {
    return this.getItem<CommunicationPreferenceEntity[]>(this.KEYS.PREFERENCES, []);
  }

  public savePreferences(data: CommunicationPreferenceEntity[]): void {
    this.setItem(this.KEYS.PREFERENCES, data);
  }

  public getConsents(): ConsentEntity[] {
    return this.getItem<ConsentEntity[]>(this.KEYS.CONSENTS, []);
  }

  public saveConsents(data: ConsentEntity[]): void {
    this.setItem(this.KEYS.CONSENTS, data);
  }

  public getPrivacyRecords(): PrivacyEntity[] {
    return this.getItem<PrivacyEntity[]>(this.KEYS.PRIVACY, []);
  }

  public savePrivacyRecords(data: PrivacyEntity[]): void {
    this.setItem(this.KEYS.PRIVACY, data);
  }

  public getStatuses(): AccountStatusEntity[] {
    return this.getItem<AccountStatusEntity[]>(this.KEYS.STATUSES, []);
  }

  public saveStatuses(data: AccountStatusEntity[]): void {
    this.setItem(this.KEYS.STATUSES, data);
  }

  public getOutboxEvents(): any[] {
    return this.getItem<any[]>(this.KEYS.EVENTS_OUTBOX, []);
  }

  public saveOutboxEvents(data: any[]): void {
    this.setItem(this.KEYS.EVENTS_OUTBOX, data);
  }

  public getApiLogs(): any[] {
    return this.getItem<any[]>(this.KEYS.API_LOGS, []);
  }

  public saveApiLogs(data: any[]): void {
    this.setItem(this.KEYS.API_LOGS, data);
  }

  // --- SEEDING METHOD ---
  public ensurePreseededData(): void {
    // 1. Groups
    const existingGroups = this.getGroups();
    if (existingGroups.length === 0) {
      const groups: CustomerGroupEntity[] = [
        { id: "grp_retail", name: "Retail", description: "Standard B2C users", discountPercentage: 0, minimumMonthlySpend: 0, tenantId: this.tenantId, version: 1, isDeleted: false, createdAt: new Date().toISOString() },
        { id: "grp_vip", name: "VIP", description: "High value B2C customers", discountPercentage: 10, minimumMonthlySpend: 5000, tenantId: this.tenantId, version: 1, isDeleted: false, createdAt: new Date().toISOString() },
        { id: "grp_wholesale", name: "Wholesale", description: "Registered merchant retailers", discountPercentage: 15, minimumMonthlySpend: 25000, tenantId: this.tenantId, version: 1, isDeleted: false, createdAt: new Date().toISOString() },
        { id: "grp_distributor", name: "Distributor", description: "Regional bulk distributors", discountPercentage: 22, minimumMonthlySpend: 100000, tenantId: this.tenantId, version: 1, isDeleted: false, createdAt: new Date().toISOString() },
        { id: "grp_corporate", name: "Corporate", description: "Institutional institutional accounts", discountPercentage: 12, minimumMonthlySpend: 15000, tenantId: this.tenantId, version: 1, isDeleted: false, createdAt: new Date().toISOString() },
      ];
      this.saveGroups(groups);
    }

    // 2. Identities
    if (localStorage.getItem("lajo_production_mode") === "true") {
      return;
    }

    const existingIdentities = this.getIdentities();
    if (existingIdentities.length === 0) {
      const id1 = "id_aarav_sharma";
      const id2 = "id_vijay_kirana";
      const id3 = "id_ananya_dist";
      const id4 = "id_meera_vip";
      const id5 = "id_lajo_admin";

      const identities: IdentityEntity[] = [
        { id: id1, mobileNumber: "9876543210", email: "aarav.sharma@lajo.com", roles: ["Customer"], activeRole: "Customer", tenantId: this.tenantId, accessibleBranches: ["BR-BOM-01"], accessibleStores: ["ST-MUM-MAIN"], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), version: 1, isDeleted: false },
        { id: id2, mobileNumber: "8876543211", email: "vijay.kumar@kirana.com", roles: ["Business User", "Customer"], activeRole: "Business User", tenantId: this.tenantId, accessibleBranches: ["BR-BOM-01"], accessibleStores: ["ST-MUM-MAIN"], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), version: 1, isDeleted: false },
        { id: id3, mobileNumber: "7776543212", email: "ananya.patel@logistics.com", roles: ["Business User", "Vendor"], activeRole: "Business User", tenantId: this.tenantId, accessibleBranches: ["BR-BLR-01", "BR-BOM-01"], accessibleStores: ["ST-BLR-MAIN"], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), version: 1, isDeleted: false },
        { id: id4, mobileNumber: "9911223344", email: "meera.sen@luxury.com", roles: ["Customer"], activeRole: "Customer", tenantId: this.tenantId, accessibleBranches: ["BR-DEL-01"], accessibleStores: ["ST-DEL-MAIN"], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), version: 1, isDeleted: false },
        { id: id5, mobileNumber: "9000000000", email: "admin@lajostore.com", roles: ["Administrator", "Employee"], activeRole: "Administrator", tenantId: this.tenantId, accessibleBranches: ["ALL"], accessibleStores: ["ALL"], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), version: 1, isDeleted: false },
      ];
      this.saveIdentities(identities);

      // Profiles
      const profiles: ProfileEntity[] = [
        { id: id1, name: "Aarav Sharma", displayName: "Aarav", avatarUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=120", gender: "Male", dob: "1994-08-15", metadata: { preferredLanguage: "hi", segment: "retail" }, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: id2, name: "Vijay Kumar", displayName: "Vijay Kirana", avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120", gender: "Male", dob: "1985-04-12", businessName: "Kumar Kirana Store", gstin: "27AAAAA1111A1Z1", pan: "ABCDE1234F", metadata: { taxExempt: false }, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: id3, name: "Ananya Patel", displayName: "Ananya Patel Distributor", avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120", gender: "Female", dob: "1990-11-20", businessName: "Patel Logistics", gstin: "24BBBBB2222B2Z2", pan: "FGHIJ5678K", metadata: { partnerTier: "diamond" }, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: id4, name: "Meera Sen", displayName: "Meera (VIP)", avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120", gender: "Female", dob: "1992-01-25", metadata: { vipLevel: "Gold_Sponsor" }, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: id5, name: "Lajo Master Admin", displayName: "Master Admin", avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=120", gender: "Male", dob: "1980-01-01", metadata: { systemLevel: 10 }, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
      ];
      this.saveProfiles(profiles);

      // Business Accounts
      const businesses: BusinessAccountEntity[] = [
        { id: "biz_vijay", identityId: id2, businessName: "Kumar Kirana Store", businessType: "Wholesaler", gstin: "27AAAAA1111A1Z1", pan: "ABCDE1234F", creditLimit: 50000, creditTermDays: 30, assignedManagerId: id5, tenantId: this.tenantId, version: 1, isDeleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: "biz_ananya", identityId: id3, businessName: "Patel Logistics", businessType: "Distributor", gstin: "24BBBBB2222B2Z2", pan: "FGHIJ5678K", creditLimit: 250000, creditTermDays: 45, assignedManagerId: id5, tenantId: this.tenantId, version: 1, isDeleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
      ];
      this.saveBusinesses(businesses);

      // Addresses
      const addresses: AddressEntity[] = [
        { id: "adr_1", identityId: id1, type: "Home", isDefault: true, addressLine1: "Flat 405, Sea Breeze Heights", addressLine2: "Bandra West", city: "Mumbai", state: "Maharashtra", pincode: "400050", country: "India", latitude: 19.0544, longitude: 72.8294, isServiceZoneValid: true, version: 1, isDeleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: "adr_2", identityId: id2, type: "Office", isDefault: true, addressLine1: "Gala No 12, APMC Market-II", addressLine2: "Vashi", city: "Navi Mumbai", state: "Maharashtra", pincode: "400703", country: "India", latitude: 19.0736, longitude: 73.0076, isServiceZoneValid: true, version: 1, isDeleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: "adr_3", identityId: id3, type: "Warehouse", isDefault: true, addressLine1: "Plot 88, GIDC Industrial Estate", addressLine2: "Naroda", city: "Ahmedabad", state: "Gujarat", pincode: "382330", country: "India", latitude: 23.0812, longitude: 72.6483, isServiceZoneValid: true, version: 1, isDeleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: "adr_4", identityId: id4, type: "Home", isDefault: true, addressLine1: "C-12, Green Park Extension", addressLine2: "Near Metro Gate 2", city: "Delhi", state: "Delhi", pincode: "110016", country: "India", latitude: 28.5588, longitude: 77.2028, isServiceZoneValid: true, version: 1, isDeleted: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
      ];
      this.saveAddresses(addresses);

      // Contacts
      const contacts: ContactEntity[] = [
        { id: "con_1", identityId: id1, primaryMobile: "9876543210", email: "aarav.sharma@lajo.com", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: "con_2", identityId: id2, primaryMobile: "8876543211", email: "vijay.kumar@kirana.com", emergencyContactName: "Asha Kumar", emergencyContactPhone: "9876543219", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: "con_3", identityId: id3, primaryMobile: "7776543212", email: "ananya.patel@logistics.com", emergencyContactName: "Raj Patel", emergencyContactPhone: "9876543218", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: "con_4", identityId: id4, primaryMobile: "9911223344", email: "meera.sen@luxury.com", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        { id: "con_5", identityId: id5, primaryMobile: "9000000000", email: "admin@lajostore.com", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
      ];
      this.saveContacts(contacts);

      // Loyalty Profiles
      const loyalty: LoyaltyProfileEntity[] = [
        { id: id1, currentPoints: 120, lifetimePoints: 500, tier: "Bronze", expiryRules: "Points expire 1 year from accrual", tenantId: this.tenantId, updatedAt: new Date().toISOString() },
        { id: id2, currentPoints: 850, lifetimePoints: 2000, tier: "Gold", expiryRules: "Points expire 1 year from accrual", tenantId: this.tenantId, updatedAt: new Date().toISOString() },
        { id: id3, currentPoints: 3400, lifetimePoints: 8000, tier: "Platinum", expiryRules: "Points never expire for Platinum tiers", tenantId: this.tenantId, updatedAt: new Date().toISOString() },
        { id: id4, currentPoints: 1250, lifetimePoints: 3000, tier: "Platinum", expiryRules: "Points never expire for Platinum tiers", tenantId: this.tenantId, updatedAt: new Date().toISOString() },
        { id: id5, currentPoints: 0, lifetimePoints: 0, tier: "Bronze", expiryRules: "Points expire 1 year from accrual", tenantId: this.tenantId, updatedAt: new Date().toISOString() },
      ];
      this.saveLoyaltyProfiles(loyalty);

      // Reward Profiles
      const rewards: RewardProfileEntity[] = [
        { id: id1, rewardBalance: 120, rewardHistory: [{ transactionId: "tx_1", pointsDelta: 100, description: "Signup Reward", date: new Date().toISOString() }] },
        { id: id2, rewardBalance: 850, rewardHistory: [{ transactionId: "tx_2", pointsDelta: 850, description: "B2B Bulk Purchase Credit", date: new Date().toISOString() }] },
        { id: id3, rewardBalance: 3400, rewardHistory: [{ transactionId: "tx_3", pointsDelta: 3400, description: "Super Distributor Bonus", date: new Date().toISOString() }] },
        { id: id4, rewardBalance: 1250, rewardHistory: [{ transactionId: "tx_4", pointsDelta: 1250, description: "VIP Referral Gift", date: new Date().toISOString() }] },
        { id: id5, rewardBalance: 0, rewardHistory: [] },
      ];
      this.saveRewardProfiles(rewards);

      // Referrals
      const referrals: ReferralEntity[] = [
        { id: "ref_1", identityId: id1, referralCode: "AARAV50", referralLink: "https://lajostore.com/ref/AARAV50", inviteHistory: [{ invitedEmailOrMobile: "friend1@gmail.com", status: "Joined", joinedIdentityId: id4, date: new Date().toISOString() }], createdAt: new Date().toISOString() },
        { id: "ref_2", identityId: id4, referralCode: "MEERA100", referralLink: "https://lajostore.com/ref/MEERA100", inviteHistory: [{ invitedEmailOrMobile: "friend2@gmail.com", status: "Pending", date: new Date().toISOString() }], createdAt: new Date().toISOString() },
      ];
      this.saveReferrals(referrals);

      // Favorites
      const favorites: FavoritesEntity[] = [
        { id: id1, favoriteProducts: ["prod_apple_fresh"], favoriteStores: ["ST-MUM-MAIN"], favoriteVendors: ["id_vijay_kirana"], updatedAt: new Date().toISOString() },
        { id: id2, favoriteProducts: ["prod_amul_butter"], favoriteStores: ["ST-MUM-MAIN"], favoriteVendors: [], updatedAt: new Date().toISOString() },
      ];
      this.saveFavorites(favorites);

      // Saved Lists
      const savedLists: SavedListEntity[] = [
        { id: "lst_1", identityId: id2, listName: "Monthly Kirana Stock", listType: "Business Purchase", items: [{ productId: "prod_amul_butter", sku: "AMUL-BUTTER-500", quantity: 50, addedAt: new Date().toISOString() }], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
      ];
      this.saveSavedLists(savedLists);

      // Preferences
      const prefs: CommunicationPreferenceEntity[] = [
        { id: id1, smsEnabled: true, emailEnabled: true, whatsAppEnabled: true, pushEnabled: false, inAppEnabled: true, updatedAt: new Date().toISOString() },
        { id: id2, smsEnabled: true, emailEnabled: false, whatsAppEnabled: true, pushEnabled: true, inAppEnabled: true, updatedAt: new Date().toISOString() },
        { id: id3, smsEnabled: true, emailEnabled: true, whatsAppEnabled: true, pushEnabled: true, inAppEnabled: true, updatedAt: new Date().toISOString() },
        { id: id4, smsEnabled: false, emailEnabled: true, whatsAppEnabled: false, pushEnabled: true, inAppEnabled: true, updatedAt: new Date().toISOString() },
        { id: id5, smsEnabled: true, emailEnabled: true, whatsAppEnabled: true, pushEnabled: true, inAppEnabled: true, updatedAt: new Date().toISOString() },
      ];
      this.savePreferences(prefs);

      // Consents
      const consents: ConsentEntity[] = [
        { id: "con_consent_1", identityId: id1, termsAccepted: true, termsAcceptedAt: new Date().toISOString(), privacyAccepted: true, privacyAcceptedAt: new Date().toISOString(), marketingConsent: true, marketingConsentAt: new Date().toISOString(), dataProcessingConsent: true, dataProcessingConsentAt: new Date().toISOString(), auditTrail: [{ action: "Terms & Privacy Acceptance on Web Portal", timestamp: new Date().toISOString(), ipAddress: "192.168.1.50" }] },
        { id: "con_consent_2", identityId: id2, termsAccepted: true, termsAcceptedAt: new Date().toISOString(), privacyAccepted: true, privacyAcceptedAt: new Date().toISOString(), marketingConsent: false, dataProcessingConsent: true, dataProcessingConsentAt: new Date().toISOString(), auditTrail: [{ action: "B2B Registration Terms Signoff", timestamp: new Date().toISOString(), ipAddress: "103.44.12.9" }] },
      ];
      this.saveConsents(consents);

      // Privacy Records
      const privacy: PrivacyEntity[] = [
        { id: id1, dataRetentionStatus: "Active", isDataAnonymized: false, lastRetentionAuditDate: new Date().toISOString() },
        { id: id2, dataRetentionStatus: "Active", isDataAnonymized: false, lastRetentionAuditDate: new Date().toISOString() },
      ];
      this.savePrivacyRecords(privacy);

      // Statuses
      const statuses: AccountStatusEntity[] = [
        { id: id1, status: "Active", statusNotes: "Verified via OTP", updatedBy: "System Auth", updatedAt: new Date().toISOString() },
        { id: id2, status: "Active", statusNotes: "B2B Document Verified", updatedBy: "id_lajo_admin", updatedAt: new Date().toISOString() },
        { id: id3, status: "Active", statusNotes: "GST Details Approved", updatedBy: "id_lajo_admin", updatedAt: new Date().toISOString() },
        { id: id4, status: "Active", statusNotes: "Auto-approved", updatedBy: "System Auth", updatedAt: new Date().toISOString() },
        { id: id5, status: "Active", statusNotes: "Bootstrap Administrator", updatedBy: "System", updatedAt: new Date().toISOString() },
      ];
      this.saveStatuses(statuses);
    }
  }

  // --- OUTBOX ENGINE FOR DOMAIN EVENTS ---
  private publishDomainEvent(eventName: string, payload: any): void {
    const outbox = this.getOutboxEvents();
    const event = {
      eventId: `evt_cust_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      eventName,
      occurredOn: new Date().toISOString(),
      tenantId: this.tenantId,
      ...payload,
    };
    outbox.unshift(event);
    this.saveOutboxEvents(outbox);
  }

  // --- BUSINESS LOGIC METHODS (CRUD & Operations) ---

  /**
   * 1. CREATE CUSTOMER IDENTITY & PROFILE
   */
  public createIdentity(params: {
    mobileNumber: string;
    email?: string;
    name: string;
    displayName?: string;
    roles?: UserRole[];
    businessName?: string;
    gstin?: string;
    pan?: string;
    initialTier?: "Bronze" | "Silver" | "Gold" | "Platinum";
  }): IdentityEntity {
    // Check validation rules
    if (!CUSTOMER_VALIDATION_RULES.mobileNumber.pattern.test(params.mobileNumber)) {
      throw new Error(CUSTOMER_VALIDATION_RULES.mobileNumber.message);
    }
    if (params.email && !CUSTOMER_VALIDATION_RULES.email.pattern.test(params.email)) {
      throw new Error(CUSTOMER_VALIDATION_RULES.email.message);
    }
    if (params.gstin && !CUSTOMER_VALIDATION_RULES.gstin.pattern.test(params.gstin)) {
      throw new Error(CUSTOMER_VALIDATION_RULES.gstin.message);
    }
    if (params.pan && !CUSTOMER_VALIDATION_RULES.pan.pattern.test(params.pan)) {
      throw new Error(CUSTOMER_VALIDATION_RULES.pan.message);
    }

    const identities = this.getIdentities();
    // Unique identity check
    if (identities.some((i) => i.mobileNumber === params.mobileNumber && !i.isDeleted)) {
      throw new Error("Identity with this mobile number already exists.");
    }

    const newId = `id_cust_${Date.now().toString().slice(-6)}`;
    const roles = params.roles || ["Customer"];

    // 1. Save Identity
    const newIdentity: IdentityEntity = {
      id: newId,
      mobileNumber: params.mobileNumber,
      email: params.email,
      roles,
      activeRole: roles[0],
      tenantId: this.tenantId,
      accessibleBranches: ["BR-BOM-01"],
      accessibleStores: ["ST-MUM-MAIN"],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: 1,
      isDeleted: false,
    };
    identities.unshift(newIdentity);
    this.saveIdentities(identities);

    // 2. Save Profile
    const profiles = this.getProfiles();
    const newProfile: ProfileEntity = {
      id: newId,
      name: params.name,
      displayName: params.displayName || params.name.split(" ")[0],
      gender: "Prefer Not to Say",
      businessName: params.businessName,
      gstin: params.gstin,
      pan: params.pan,
      metadata: {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    profiles.unshift(newProfile);
    this.saveProfiles(profiles);

    // 3. Save Contact
    const contacts = this.getContacts();
    const newContact: ContactEntity = {
      id: `con_${Date.now().toString().slice(-6)}`,
      identityId: newId,
      primaryMobile: params.mobileNumber,
      email: params.email,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    contacts.unshift(newContact);
    this.saveContacts(contacts);

    // 4. Save Loyalty & Rewards
    const loyaltyList = this.getLoyaltyProfiles();
    const newLoyalty: LoyaltyProfileEntity = {
      id: newId,
      currentPoints: 100, // Welcome points
      lifetimePoints: 100,
      tier: params.initialTier || "Bronze",
      expiryRules: "Points expire 1 year from welcome",
      tenantId: this.tenantId,
      updatedAt: new Date().toISOString(),
    };
    loyaltyList.unshift(newLoyalty);
    this.saveLoyaltyProfiles(loyaltyList);

    const rewards = this.getRewardProfiles();
    const newReward: RewardProfileEntity = {
      id: newId,
      rewardBalance: 100,
      rewardHistory: [{ transactionId: `tx_welcome_${newId}`, pointsDelta: 100, description: "Welcome Sign-up Bonus Points", date: new Date().toISOString() }],
    };
    rewards.unshift(newReward);
    this.saveRewardProfiles(rewards);

    // 5. Default Preferences
    const prefs = this.getPreferences();
    const newPref: CommunicationPreferenceEntity = {
      id: newId,
      smsEnabled: true,
      emailEnabled: true,
      whatsAppEnabled: false,
      pushEnabled: true,
      inAppEnabled: true,
      updatedAt: new Date().toISOString(),
    };
    prefs.unshift(newPref);
    this.savePreferences(prefs);

    // 6. Default Status
    const statuses = this.getStatuses();
    const newStatus: AccountStatusEntity = {
      id: newId,
      status: "Active",
      statusNotes: "Auto-approved at signup",
      updatedBy: "System Auth",
      updatedAt: new Date().toISOString(),
    };
    statuses.unshift(newStatus);
    this.saveStatuses(statuses);

    // 7. Publish Event
    this.publishDomainEvent("CustomerCreated", {
      identityId: newId,
      mobileNumber: params.mobileNumber,
      name: params.name,
      roles,
    } as CustomerCreatedEvent);

    this.publishDomainEvent("LoyaltyProfileCreated", {
      identityId: newId,
      tier: newLoyalty.tier,
      initialPoints: 100,
    } as LoyaltyProfileCreatedEvent);

    return newIdentity;
  }

  /**
   * 2. UPDATE PROFILE
   */
  public updateProfile(identityId: string, params: {
    name: string;
    displayName?: string;
    gender?: "Male" | "Female" | "Other" | "Prefer Not to Say";
    dob?: string;
    businessName?: string;
    gstin?: string;
    pan?: string;
    metadata?: Record<string, any>;
  }): ProfileEntity {
    const profiles = this.getProfiles();
    const profile = profiles.find((p) => p.id === identityId);
    if (!profile) throw new Error("Profile not found.");

    if (params.gstin && !CUSTOMER_VALIDATION_RULES.gstin.pattern.test(params.gstin)) {
      throw new Error(CUSTOMER_VALIDATION_RULES.gstin.message);
    }
    if (params.pan && !CUSTOMER_VALIDATION_RULES.pan.pattern.test(params.pan)) {
      throw new Error(CUSTOMER_VALIDATION_RULES.pan.message);
    }

    profile.name = params.name;
    profile.displayName = params.displayName;
    if (params.gender) profile.gender = params.gender;
    if (params.dob) profile.dob = params.dob;
    if (params.businessName) profile.businessName = params.businessName;
    if (params.gstin) profile.gstin = params.gstin;
    if (params.pan) profile.pan = params.pan;
    if (params.metadata) profile.metadata = { ...profile.metadata, ...params.metadata };
    profile.updatedAt = new Date().toISOString();

    this.saveProfiles(profiles);

    // Update optimistic version of identity
    const identities = this.getIdentities();
    const identity = identities.find((i) => i.id === identityId);
    if (identity) {
      identity.version += 1;
      identity.updatedAt = new Date().toISOString();
      this.saveIdentities(identities);
    }

    this.publishDomainEvent("CustomerUpdated", {
      identityId,
      name: profile.name,
      displayName: profile.displayName,
      email: identity?.email,
    } as CustomerUpdatedEvent);

    return profile;
  }

  /**
   * 3. ADDRESS ENGINE - ADD ADDRESS
   */
  public addAddress(identityId: string, params: {
    type: AddressType;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
    latitude?: number;
    longitude?: number;
    isDefault?: boolean;
  }): AddressEntity {
    if (!CUSTOMER_VALIDATION_RULES.pincode.pattern.test(params.pincode)) {
      throw new Error(CUSTOMER_VALIDATION_RULES.pincode.message);
    }

    const addresses = this.getAddresses();

    // If isDefault is true, remove default flag from other addresses of same user
    if (params.isDefault) {
      addresses.forEach((a) => {
        if (a.identityId === identityId) {
          a.isDefault = false;
        }
      });
    }

    const isZoneValid = ["400050", "400703", "382330", "110016", "560066", "560001", "400001"].includes(params.pincode);

    const newAddr: AddressEntity = {
      id: `adr_${Date.now().toString().slice(-6)}`,
      identityId,
      type: params.type,
      isDefault: params.isDefault || false,
      addressLine1: params.addressLine1,
      addressLine2: params.addressLine2,
      city: params.city,
      state: params.state,
      pincode: params.pincode,
      country: params.country,
      latitude: params.latitude,
      longitude: params.longitude,
      isServiceZoneValid: isZoneValid,
      version: 1,
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addresses.unshift(newAddr);
    this.saveAddresses(addresses);

    this.publishDomainEvent("AddressAdded", {
      addressId: newAddr.id,
      identityId,
      type: newAddr.type,
      pincode: newAddr.pincode,
    } as AddressAddedEvent);

    return newAddr;
  }

  /**
   * 4. ADDRESS ENGINE - UPDATE ADDRESS
   */
  public updateAddress(addressId: string, params: Partial<AddressEntity>): AddressEntity {
    const addresses = this.getAddresses();
    const addr = addresses.find((a) => a.id === addressId);
    if (!addr) throw new Error("Address not found.");

    if (params.pincode && !CUSTOMER_VALIDATION_RULES.pincode.pattern.test(params.pincode)) {
      throw new Error(CUSTOMER_VALIDATION_RULES.pincode.message);
    }

    if (params.isDefault && addr.identityId) {
      addresses.forEach((a) => {
        if (a.identityId === addr.identityId) {
          a.isDefault = false;
        }
      });
    }

    Object.assign(addr, params);
    addr.version += 1;
    addr.updatedAt = new Date().toISOString();

    if (params.pincode) {
      addr.isServiceZoneValid = ["400050", "400703", "382330", "110016", "560066", "560001", "400001"].includes(params.pincode);
    }

    this.saveAddresses(addresses);

    this.publishDomainEvent("AddressUpdated", {
      addressId: addr.id,
      identityId: addr.identityId,
      type: addr.type,
      pincode: addr.pincode,
    } as AddressUpdatedEvent);

    return addr;
  }

  /**
   * 5. REGISTER B2B BUSINESS ACCOUNT
   */
  public registerBusinessAccount(identityId: string, params: {
    businessName: string;
    businessType: BusinessType;
    creditLimit: number;
    creditTermDays: number;
    gstin?: string;
    pan?: string;
  }): BusinessAccountEntity {
    const businesses = this.getBusinesses();

    if (params.gstin && !CUSTOMER_VALIDATION_RULES.gstin.pattern.test(params.gstin)) {
      throw new Error(CUSTOMER_VALIDATION_RULES.gstin.message);
    }
    if (params.pan && !CUSTOMER_VALIDATION_RULES.pan.pattern.test(params.pan)) {
      throw new Error(CUSTOMER_VALIDATION_RULES.pan.message);
    }

    const newBiz: BusinessAccountEntity = {
      id: `biz_${Date.now().toString().slice(-6)}`,
      identityId,
      businessName: params.businessName,
      businessType: params.businessType,
      gstin: params.gstin,
      pan: params.pan,
      creditLimit: params.creditLimit,
      creditTermDays: params.creditTermDays,
      tenantId: this.tenantId,
      version: 1,
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    businesses.unshift(newBiz);
    this.saveBusinesses(businesses);

    // Promote Active User Role Switching
    const identities = this.getIdentities();
    const identity = identities.find((i) => i.id === identityId);
    if (identity) {
      if (!identity.roles.includes("Business User")) {
        identity.roles.push("Business User");
      }
      identity.activeRole = "Business User";
      identity.updatedAt = new Date().toISOString();
      this.saveIdentities(identities);
    }

    // Also update profile businessName
    const profiles = this.getProfiles();
    const profile = profiles.find((p) => p.id === identityId);
    if (profile) {
      profile.businessName = params.businessName;
      profile.gstin = params.gstin;
      profile.pan = params.pan;
      this.saveProfiles(profiles);
    }

    return newBiz;
  }

  /**
   * 6. SWITCH ACTIVE ROLE (ONE IDENTITY -> MULTIPLE ROLES)
   */
  public switchActiveRole(identityId: string, targetRole: UserRole): IdentityEntity {
    const identities = this.getIdentities();
    const identity = identities.find((i) => i.id === identityId);
    if (!identity) throw new Error("Identity not found.");

    if (!identity.roles.includes(targetRole)) {
      throw new Error(`This identity is not registered with role: ${targetRole}`);
    }

    identity.activeRole = targetRole;
    identity.updatedAt = new Date().toISOString();
    this.saveIdentities(identities);

    return identity;
  }

  /**
   * 6b. UPDATE IDENTITY ROLES (AUDITED ROLE MAPPING)
   */
  public updateIdentityRoles(identityId: string, newRoles: UserRole[], reason: string, updatedBy: string): IdentityEntity {
    const identities = this.getIdentities();
    const identity = identities.find((i) => i.id === identityId);
    if (!identity) throw new Error("Identity not found.");
    if (newRoles.length === 0) throw new Error("An identity must have at least one role.");

    const oldRoles = [...identity.roles];
    identity.roles = newRoles;
    if (!newRoles.includes(identity.activeRole)) {
      identity.activeRole = newRoles[0];
    }
    identity.updatedAt = new Date().toISOString();
    this.saveIdentities(identities);

    // Publish event
    this.publishDomainEvent("IdentityRolesUpdated", {
      identityId,
      oldRoles,
      newRoles,
      reason,
      updatedBy,
    });

    return identity;
  }

  /**
   * 7. CHANGE ACCOUNT STATUS (AUDIT LOG & POLICY ENFORCEMENT)
   */
  public updateAccountStatus(identityId: string, status: AccountStatus, reason: string, updatedBy: string): AccountStatusEntity {
    const statuses = this.getStatuses();
    let statusRecord = statuses.find((s) => s.id === identityId);

    if (!statusRecord) {
      statusRecord = {
        id: identityId,
        status,
        statusNotes: reason,
        updatedBy,
        updatedAt: new Date().toISOString(),
      };
      statuses.unshift(statusRecord);
    } else {
      statusRecord.status = status;
      statusRecord.statusNotes = reason;
      statusRecord.updatedBy = updatedBy;
      statusRecord.updatedAt = new Date().toISOString();
    }

    this.saveStatuses(statuses);

    if (status === "Active") {
      this.publishDomainEvent("CustomerActivated", {
        identityId,
        notes: reason,
      } as CustomerActivatedEvent);
    } else if (status === "Suspended" || status === "Blocked") {
      this.publishDomainEvent("CustomerSuspended", {
        identityId,
        reason,
      } as CustomerSuspendedEvent);
    }

    return statusRecord;
  }

  /**
   * 8. LOYALTY PROFILE - ACCRUE POINTS
   */
  public accruePoints(identityId: string, points: number, reason: string): LoyaltyProfileEntity {
    const loyaltyList = this.getLoyaltyProfiles();
    const loyalty = loyaltyList.find((l) => l.id === identityId);
    if (!loyalty) throw new Error("Loyalty profile not found.");

    loyalty.currentPoints += points;
    loyalty.lifetimePoints += points;
    loyalty.updatedAt = new Date().toISOString();

    // Auto promote tiers based on lifetime points
    if (loyalty.lifetimePoints >= 5000) {
      loyalty.tier = "Platinum";
    } else if (loyalty.lifetimePoints >= 2500) {
      loyalty.tier = "Gold";
    } else if (loyalty.lifetimePoints >= 1000) {
      loyalty.tier = "Silver";
    }

    this.saveLoyaltyProfiles(loyaltyList);

    // Append reward history
    const rewards = this.getRewardProfiles();
    const reward = rewards.find((r) => r.id === identityId);
    if (reward) {
      reward.rewardBalance += points;
      reward.rewardHistory.unshift({
        transactionId: `tx_accrue_${Date.now().toString().slice(-4)}`,
        pointsDelta: points,
        description: reason,
        date: new Date().toISOString(),
      });
      this.saveRewardProfiles(rewards);
    }

    return loyalty;
  }

  /**
   * 9. UPDATE PREFERENCES
   */
  public updateCommunicationPreferences(identityId: string, params: {
    smsEnabled: boolean;
    emailEnabled: boolean;
    whatsAppEnabled: boolean;
    pushEnabled: boolean;
    inAppEnabled: boolean;
  }): CommunicationPreferenceEntity {
    const prefs = this.getPreferences();
    const pref = prefs.find((p) => p.id === identityId);
    if (!pref) throw new Error("Preferences profile not found.");

    Object.assign(pref, params);
    pref.updatedAt = new Date().toISOString();
    this.savePreferences(prefs);

    this.publishDomainEvent("PreferenceUpdated", {
      identityId,
      smsEnabled: pref.smsEnabled,
      emailEnabled: pref.emailEnabled,
      whatsAppEnabled: pref.whatsAppEnabled,
    } as PreferenceUpdatedEvent);

    return pref;
  }

  /**
   * 10. UPDATE CONSENTS (AUDIT TRAIL PRESERVED)
   */
  public updateConsent(identityId: string, params: {
    termsAccepted?: boolean;
    privacyAccepted?: boolean;
    marketingConsent?: boolean;
    dataProcessingConsent?: boolean;
    ipAddress?: string;
  }): ConsentEntity {
    const consents = this.getConsents();
    let consent = consents.find((c) => c.identityId === identityId);

    if (!consent) {
      consent = {
        id: `con_consent_${Date.now().toString().slice(-6)}`,
        identityId,
        termsAccepted: params.termsAccepted || false,
        termsAcceptedAt: params.termsAccepted ? new Date().toISOString() : undefined,
        privacyAccepted: params.privacyAccepted || false,
        privacyAcceptedAt: params.privacyAccepted ? new Date().toISOString() : undefined,
        marketingConsent: params.marketingConsent || false,
        marketingConsentAt: params.marketingConsent ? new Date().toISOString() : undefined,
        dataProcessingConsent: params.dataProcessingConsent || false,
        dataProcessingConsentAt: params.dataProcessingConsent ? new Date().toISOString() : undefined,
        auditTrail: [],
      };
      consents.unshift(consent);
    } else {
      if (params.termsAccepted !== undefined) {
        consent.termsAccepted = params.termsAccepted;
        consent.termsAcceptedAt = params.termsAccepted ? new Date().toISOString() : undefined;
      }
      if (params.privacyAccepted !== undefined) {
        consent.privacyAccepted = params.privacyAccepted;
        consent.privacyAcceptedAt = params.privacyAccepted ? new Date().toISOString() : undefined;
      }
      if (params.marketingConsent !== undefined) {
        consent.marketingConsent = params.marketingConsent;
        consent.marketingConsentAt = params.marketingConsent ? new Date().toISOString() : undefined;
      }
      if (params.dataProcessingConsent !== undefined) {
        consent.dataProcessingConsent = params.dataProcessingConsent;
        consent.dataProcessingConsentAt = params.dataProcessingConsent ? new Date().toISOString() : undefined;
      }
    }

    consent.auditTrail.unshift({
      action: `Updated consents: Terms(${consent.termsAccepted}), Privacy(${consent.privacyAccepted}), Marketing(${consent.marketingConsent}), DataProcessing(${consent.dataProcessingConsent})`,
      timestamp: new Date().toISOString(),
      ipAddress: params.ipAddress || "127.0.0.1",
    });

    this.saveConsents(consents);

    this.publishDomainEvent("ConsentUpdated", {
      identityId,
      termsAccepted: consent.termsAccepted,
      privacyAccepted: consent.privacyAccepted,
    } as ConsentUpdatedEvent);

    return consent;
  }

  /**
   * 11. PRIVACY COMPLIANCE - RECORD DATA EXPORT & DELETION REQUESTS
   */
  public requestDataPrivacyAction(identityId: string, action: "export" | "deactivate" | "delete"): PrivacyEntity {
    const records = this.getPrivacyRecords();
    let record = records.find((r) => r.id === identityId);

    if (!record) {
      record = {
        id: identityId,
        dataRetentionStatus: "Active",
        isDataAnonymized: false,
        lastRetentionAuditDate: new Date().toISOString(),
      };
      records.unshift(record);
    }

    if (action === "export") {
      record.exportRequestedAt = new Date().toISOString();
    } else if (action === "deactivate") {
      record.dataRetentionStatus = "DeactivationPending";
      record.exportRequestedAt = new Date().toISOString();
    } else if (action === "delete") {
      record.dataRetentionStatus = "DeletionPending";
      record.deleteRequestedAt = new Date().toISOString();
    }

    record.lastRetentionAuditDate = new Date().toISOString();
    this.savePrivacyRecords(records);

    return record;
  }

  /**
   * 12. FAVORITES & SAVED SHOPPING LISTS
   */
  public toggleFavoriteProduct(identityId: string, productId: string): FavoritesEntity {
    const favorites = this.getFavorites();
    let fav = favorites.find((f) => f.id === identityId);

    if (!fav) {
      fav = {
        id: identityId,
        favoriteProducts: [productId],
        favoriteStores: [],
        favoriteVendors: [],
        updatedAt: new Date().toISOString(),
      };
      favorites.unshift(fav);
    } else {
      if (fav.favoriteProducts.includes(productId)) {
        fav.favoriteProducts = fav.favoriteProducts.filter((id) => id !== productId);
      } else {
        fav.favoriteProducts.push(productId);
      }
      fav.updatedAt = new Date().toISOString();
    }

    this.saveFavorites(favorites);
    return fav;
  }

  public getSavedShoppingLists(identityId: string): SavedListEntity[] {
    return this.getSavedLists().filter((l) => l.identityId === identityId);
  }

  public saveShoppingList(identityId: string, listName: string, listType: "Shopping" | "Business Purchase", items: SavedListEntity["items"]): SavedListEntity {
    const lists = this.getSavedLists();
    const newList: SavedListEntity = {
      id: `lst_${Date.now().toString().slice(-6)}`,
      identityId,
      listName,
      listType,
      items,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    lists.unshift(newList);
    this.saveSavedLists(lists);
    return newList;
  }

  // --- VERSIONED REST API SIMULATION GATEWAY ---
  public simulateApiCall(method: "GET" | "POST" | "PUT" | "DELETE", url: string, payload?: any): {
    status: number;
    statusText: string;
    headers: Record<string, string>;
    body: any;
  } {
    const logs = this.getApiLogs();
    const responseHeaders = {
      "Content-Type": "application/json",
      "X-Lajo-API-Version": "v1",
      "Cache-Control": "no-cache",
      "X-Frame-Options": "DENY",
    };

    let status = 200;
    let statusText = "OK";
    let body: any = null;

    try {
      const u = new URL(url, "https://api.lajostore.com");
      const path = u.pathname;

      if (path === "/api/v1/customers" && method === "GET") {
        const idents = this.getIdentities().filter((i) => !i.isDeleted);
        const profs = this.getProfiles();
        const stats = this.getStatuses();

        const data = idents.map((i) => {
          const profile = profs.find((p) => p.id === i.id);
          const statusRec = stats.find((s) => s.id === i.id);
          return {
            ...i,
            profile,
            status: statusRec ? statusRec.status : "Active",
          };
        });
        body = { customers: data, total: data.length };
      } else if (path === "/api/v1/customers" && method === "POST") {
        if (!payload || !payload.mobileNumber || !payload.name) {
          status = 400;
          statusText = "Bad Request";
          body = { error: "Missing mobileNumber or name in request body." };
        } else {
          const created = this.createIdentity(payload);
          status = 201;
          statusText = "Created";
          body = { customer: created, message: "Customer Identity pre-seeded and active." };
        }
      } else if (path.startsWith("/api/v1/customers/") && method === "GET") {
        const id = path.split("/").pop();
        const identity = this.getIdentities().find((i) => i.id === id && !i.isDeleted);
        if (!identity) {
          status = 404;
          statusText = "Not Found";
          body = { error: `Customer with Identity ID ${id} not found.` };
        } else {
          const profile = this.getProfiles().find((p) => p.id === id);
          const contact = this.getContacts().find((c) => c.identityId === id);
          const addresses = this.getAddresses().filter((a) => a.identityId === id && !a.isDeleted);
          const loyalty = this.getLoyaltyProfiles().find((l) => l.id === id);
          const pref = this.getPreferences().find((p) => p.id === id);
          const statusRec = this.getStatuses().find((s) => s.id === id);

          body = {
            customer: {
              ...identity,
              profile,
              contact,
              addresses,
              loyalty,
              preferences: pref,
              accountStatus: statusRec ? statusRec.status : "Active",
            },
          };
        }
      } else if (path.startsWith("/api/v1/customers/") && method === "PUT") {
        const id = path.split("/").pop();
        if (!id) {
          status = 400;
          statusText = "Bad Request";
          body = { error: "Missing identity ID." };
        } else {
          const updated = this.updateProfile(id, payload);
          body = { profile: updated, message: "Profile successfully modified in the Customer Registry." };
        }
      } else if (path.startsWith("/api/v1/customers/") && method === "DELETE") {
        const id = path.split("/").pop();
        const identities = this.getIdentities();
        const identity = identities.find((i) => i.id === id);
        if (!identity) {
          status = 404;
          statusText = "Not Found";
          body = { error: "Customer not found" };
        } else {
          identity.isDeleted = true;
          this.saveIdentities(identities);
          body = { success: true, message: `Soft-deleted customer with identity ${id} successfully.` };
        }
      } else if (path === "/api/v1/addresses" && method === "POST") {
        const created = this.addAddress(payload.identityId, payload);
        status = 201;
        statusText = "Created";
        body = { address: created };
      } else if (path === "/api/v1/businesses" && method === "POST") {
        const created = this.registerBusinessAccount(payload.identityId, payload);
        status = 201;
        statusText = "Created";
        body = { business: created };
      } else if (path === "/api/v1/groups" && method === "GET") {
        body = { groups: this.getGroups() };
      } else {
        status = 404;
        statusText = "Not Found";
        body = { error: `API Endpoint ${method} ${path} is not configured or mapped.` };
      }
    } catch (err: any) {
      status = 500;
      statusText = "Internal Server Error";
      body = { error: err.message || "An unhandled REST exception occurred." };
    }

    const logEntry = {
      id: `api_log_${Date.now()}`,
      timestamp: new Date().toISOString(),
      method,
      url,
      payload: payload ? JSON.parse(JSON.stringify(payload)) : null,
      status,
      statusText,
      response: body,
    };

    logs.unshift(logEntry);
    this.saveApiLogs(logs);

    return {
      status,
      statusText,
      headers: responseHeaders,
      body,
    };
  }
}

// Global Singleton Export for Customer SDK
export const customerSdk = new CustomerIdentitySdk();
