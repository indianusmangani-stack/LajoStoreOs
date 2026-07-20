/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Users,
  MapPin,
  CreditCard,
  Award,
  Share2,
  Heart,
  List,
  Settings,
  ShieldAlert,
  Trash2,
  Send,
  RefreshCw,
  Sliders,
  CheckCircle,
  AlertTriangle,
  FileCode,
  UserCheck,
  Search,
  Plus,
  ArrowRight,
  Database,
  Building,
  Mail,
  Phone,
  Lock,
  Download,
  ToggleLeft,
  X,
  Play,
} from "lucide-react";

import { customerSdk } from "../application/customerSdk";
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
  CUSTOMER_PERMISSION_MATRIX,
} from "../domain/customerTypes";

export default function CustomerIdentityManager({ isSuperAdminDevMode }: { isSuperAdminDevMode?: boolean }) {
  // Navigation tabs organized by Admin vs Customer App
  const [portalMode, setPortalMode] = useState<"admin" | "customer">("admin");
  
  // Admin view sub-tabs
  const [adminTab, setAdminTab] = useState<
    | "customers"
    | "businesses"
    | "groups"
    | "loyalty"
    | "referrals"
    | "privacy"
    | "audit-events"
    | "api-simulator"
  >("customers");

  useEffect(() => {
    if (isSuperAdminDevMode === false && adminTab === "api-simulator") {
      setAdminTab("customers");
    }
  }, [isSuperAdminDevMode, adminTab]);

  // Customer app sub-tabs
  const [customerAppTab, setCustomerAppTab] = useState<
    | "profile"
    | "addresses"
    | "wallet-rewards"
    | "favorites-lists"
    | "preferences-consents"
  >("profile");

  // Selected customer for end-user simulation
  const [simulatedCustomerId, setSimulatedCustomerId] = useState<string>("id_aarav_sharma");

  // Force re-renders
  const [tick, setTick] = useState<number>(0);
  const forceUpdate = () => setTick((t) => t + 1);

  // States for search and filters
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Master Identity Workspace states (BR-018, BR-019)
  const [masterRoleFilter, setMasterRoleFilter] = useState<
    "Customers" | "Business Users" | "Suppliers" | "Delivery Partners" | "Marketing Partners" | "Platform Staff" | "Admin Users"
  >("Customers");
  const [selectedBranchFilter, setSelectedBranchFilter] = useState<string>("ALL");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>("ALL");
  const [selectedIdentityIdForProfile, setSelectedIdentityIdForProfile] = useState<string | null>(null);

  // Form states - Create Identity
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [formMobile, setFormMobile] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formName, setFormName] = useState("");
  const [formRole, setFormRole] = useState<UserRole>("Customer");
  const [formTier, setFormTier] = useState<"Bronze" | "Silver" | "Gold" | "Platinum">("Bronze");
  const [formError, setFormError] = useState("");

  // Form states - Register Business
  const [isBusinessModalOpen, setIsBusinessModalOpen] = useState(false);
  const [selectedIdentityForBiz, setSelectedIdentityForBiz] = useState("");
  const [formBizName, setFormBizName] = useState("");
  const [formBizType, setFormBizType] = useState<BusinessType>("Wholesaler");
  const [formGstin, setFormGstin] = useState("");
  const [formPan, setFormPan] = useState("");
  const [formCreditLimit, setFormCreditLimit] = useState(50000);
  const [formCreditTerm, setFormCreditTerm] = useState(30);

  // Form states - Add Address
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [selectedIdentityForAddress, setSelectedIdentityForAddress] = useState("");
  const [formAddrType, setFormAddrType] = useState<AddressType>("Home");
  const [formAddrLine1, setFormAddrLine1] = useState("");
  const [formAddrLine2, setFormAddrLine2] = useState("");
  const [formAddrCity, setFormAddrCity] = useState("");
  const [formAddrState, setFormAddrState] = useState("");
  const [formAddrPincode, setFormAddrPincode] = useState("");
  const [formAddrDefault, setFormAddrDefault] = useState(true);

  // API simulator tool states
  const [simMethod, setSimMethod] = useState<"GET" | "POST" | "PUT" | "DELETE">("GET");
  const [simUrl, setSimUrl] = useState("https://api.lajostore.com/api/v1/customers");
  const [simPayload, setSimPayload] = useState(
    JSON.stringify(
      {
        mobileNumber: "9123456789",
        email: "sneha.patel@gmail.com",
        name: "Sneha Patel",
        roles: ["Customer"],
        initialTier: "Silver",
      },
      null,
      2
    )
  );
  const [simResponse, setSimResponse] = useState<any>(null);

  // Load initialized customer sdk state on change
  const identities = customerSdk.getIdentities().filter((i) => !i.isDeleted);
  const profiles = customerSdk.getProfiles();
  const businesses = customerSdk.getBusinesses().filter((b) => !b.isDeleted);
  const addresses = customerSdk.getAddresses().filter((a) => !a.isDeleted);
  const loyaltyProfiles = customerSdk.getLoyaltyProfiles();
  const rewardProfiles = customerSdk.getRewardProfiles();
  const groups = customerSdk.getGroups();
  const outbox = customerSdk.getOutboxEvents();
  const apiLogs = customerSdk.getApiLogs();
  const statuses = customerSdk.getStatuses();
  const consents = customerSdk.getConsents();
  const privacyRecords = customerSdk.getPrivacyRecords();
  const favorites = customerSdk.getFavorites();
  const savedLists = customerSdk.getSavedLists();

  // Selected identity details for Simulating Customer
  const simulatedIdentity = identities.find((i) => i.id === simulatedCustomerId);
  const simulatedProfile = profiles.find((p) => p.id === simulatedCustomerId);
  const simulatedLoyalty = loyaltyProfiles.find((l) => l.id === simulatedCustomerId);
  const simulatedReward = rewardProfiles.find((r) => r.id === simulatedCustomerId);
  const simulatedPrefs = customerSdk.getPreferences().find((p) => p.id === simulatedCustomerId);
  const simulatedAddressList = addresses.filter((a) => a.identityId === simulatedCustomerId);
  const simulatedSavedLists = savedLists.filter((l) => l.identityId === simulatedCustomerId);
  const simulatedFavs = favorites.find((f) => f.id === simulatedCustomerId);

  // Custom function to create customer
  const handleCreateIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    try {
      customerSdk.createIdentity({
        mobileNumber: formMobile,
        email: formEmail || undefined,
        name: formName,
        roles: [formRole],
        initialTier: formTier,
      });

      // Clear forms
      setFormMobile("");
      setFormEmail("");
      setFormName("");
      setIsCreateModalOpen(false);
      forceUpdate();
    } catch (err: any) {
      setFormError(err.message || "Failed to create identity.");
    }
  };

  // Custom function to add address
  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    try {
      customerSdk.addAddress(selectedIdentityForAddress, {
        type: formAddrType,
        addressLine1: formAddrLine1,
        addressLine2: formAddrLine2 || undefined,
        city: formAddrCity,
        state: formAddrState,
        pincode: formAddrPincode,
        country: "India",
        isDefault: formAddrDefault,
      });

      // Reset
      setFormAddrLine1("");
      setFormAddrLine2("");
      setFormAddrCity("");
      setFormAddrState("");
      setFormAddrPincode("");
      setIsAddressModalOpen(false);
      forceUpdate();
    } catch (err: any) {
      setFormError(err.message || "Failed to add address.");
    }
  };

  // Custom function to register business B2B
  const handleRegisterBusiness = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    try {
      customerSdk.registerBusinessAccount(selectedIdentityForBiz, {
        businessName: formBizName,
        businessType: formBizType,
        creditLimit: formCreditLimit,
        creditTermDays: formCreditTerm,
        gstin: formGstin || undefined,
        pan: formPan || undefined,
      });

      // Reset
      setFormBizName("");
      setFormGstin("");
      setFormPan("");
      setFormCreditLimit(50000);
      setFormCreditTerm(30);
      setIsBusinessModalOpen(false);
      forceUpdate();
    } catch (err: any) {
      setFormError(err.message || "Failed to register business.");
    }
  };

  // Switch Role
  const handleSwitchRole = (identityId: string, role: UserRole) => {
    try {
      customerSdk.switchActiveRole(identityId, role);
      forceUpdate();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Change Account Status
  const handleChangeStatus = (identityId: string, nextStatus: AccountStatus) => {
    const reason = prompt(`Enter reason for switching status to ${nextStatus}:`);
    if (reason === null) return;
    customerSdk.updateAccountStatus(identityId, nextStatus, reason || "Manual override", "id_lajo_admin");
    forceUpdate();
  };

  // Accrue manual loyalty reward points
  const handleAccruePoints = (identityId: string) => {
    const pointsStr = prompt("Enter reward points to accrue (e.g. 250):");
    if (!pointsStr) return;
    const points = parseInt(pointsStr, 10);
    if (isNaN(points)) return;
    customerSdk.accruePoints(identityId, points, "Manual loyalty bonus adjusted by administrator");
    forceUpdate();
  };

  // Request Data Privacy action
  const handlePrivacyAction = (identityId: string, action: "export" | "deactivate" | "delete") => {
    customerSdk.requestDataPrivacyAction(identityId, action);
    alert(`Privacy request recorded successfully! Current status updated.`);
    forceUpdate();
  };

  // Toggle communications preferences
  const handlePreferenceToggle = (identityId: string, field: "sms" | "email" | "whatsApp" | "push" | "inApp") => {
    const pref = customerSdk.getPreferences().find((p) => p.id === identityId);
    if (!pref) return;

    customerSdk.updateCommunicationPreferences(identityId, {
      smsEnabled: field === "sms" ? !pref.smsEnabled : pref.smsEnabled,
      emailEnabled: field === "email" ? !pref.emailEnabled : pref.emailEnabled,
      whatsAppEnabled: field === "whatsApp" ? !pref.whatsAppEnabled : pref.whatsAppEnabled,
      pushEnabled: field === "push" ? !pref.pushEnabled : pref.pushEnabled,
      inAppEnabled: field === "inApp" ? !pref.inAppEnabled : pref.inAppEnabled,
    });
    forceUpdate();
  };

  // Run Simulated REST API Call
  const handleRunApiSimulation = () => {
    let parsedPayload: any = undefined;
    if (["POST", "PUT"].includes(simMethod) && simPayload) {
      try {
        parsedPayload = JSON.parse(simPayload);
      } catch (err) {
        setSimResponse({ error: "Invalid JSON format in Request Payload." });
        return;
      }
    }

    const result = customerSdk.simulateApiCall(simMethod, simUrl, parsedPayload);
    setSimResponse(result);
    forceUpdate();
  };

  // Seed default shopping list item
  const handleCreateSampleList = (identityId: string) => {
    customerSdk.saveShoppingList(identityId, "Weekly Pantry Restock", "Shopping", [
      { productId: "prod_apple_fresh", sku: "APL-FRSH-KG", quantity: 3, addedAt: new Date().toISOString() },
      { productId: "prod_amul_butter", sku: "AMUL-BUT-500", quantity: 1, addedAt: new Date().toISOString() },
    ]);
    forceUpdate();
  };

  // Toggle favorite product
  const handleToggleFavProduct = (identityId: string, prodId: string) => {
    customerSdk.toggleFavoriteProduct(identityId, prodId);
    forceUpdate();
  };

  return (
    <div id="customer-identity-container" className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-emerald-850 to-indigo-950 px-6 py-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider">
            <Users className="h-4 w-4" />
            <span>Master Enterprise Module</span>
          </div>
          <h2 className="text-xl font-black text-white tracking-tight mt-1">
            Customer & Identity Engine
          </h2>
          <p className="text-xs text-slate-300 max-w-xl mt-1 leading-relaxed">
            Enterprise Single Source of Truth (SSOT) managing core client identities, B2B business units, 
            loyalty profiles, privacy-consent registers, and micro-segmented consumer groups.
          </p>
        </div>

        {/* Global Tab Switch */}
        <div className="flex bg-slate-800/60 p-1 rounded-xl border border-slate-700 self-stretch md:self-auto">
          <button
            id="portal-btn-admin"
            onClick={() => setPortalMode("admin")}
            className={`flex-1 md:flex-none flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              portalMode === "admin"
                ? "bg-emerald-500 text-slate-950 shadow"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <Sliders className="h-3.5 w-3.5" />
            Enterprise Admin
          </button>
          <button
            id="portal-btn-customer"
            onClick={() => setPortalMode("customer")}
            className={`flex-1 md:flex-none flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              portalMode === "customer"
                ? "bg-indigo-500 text-white shadow"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <UserCheck className="h-3.5 w-3.5" />
            Simple Customer App
          </button>
        </div>
      </div>

      {/* 2. ENTERPRISE ADMIN PORTAL VIEW */}
      {portalMode === "admin" ? (
        <div className="flex flex-col lg:flex-row min-h-[600px]">
          {/* Admin Sidebar Navigation */}
          <div className="w-full lg:w-64 bg-slate-50 border-r border-slate-200 flex flex-col justify-between p-4 shrink-0">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-3 mb-2">
                SSOT Registries
              </span>
              <button
                id="admin-tab-customers"
                onClick={() => setAdminTab("customers")}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all ${
                  adminTab === "customers"
                    ? "bg-emerald-50 text-emerald-800 border-l-4 border-emerald-500 shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Users className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>Customer Identities</span>
                <span className="ml-auto bg-emerald-100 text-emerald-800 text-[10px] px-1.5 py-0.5 rounded font-bold">
                  {identities.length}
                </span>
              </button>

              <button
                id="admin-tab-businesses"
                onClick={() => setAdminTab("businesses")}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all ${
                  adminTab === "businesses"
                    ? "bg-emerald-50 text-emerald-800 border-l-4 border-emerald-500 shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Building className="h-4 w-4 shrink-0 text-amber-600" />
                <span>Business Accounts</span>
                <span className="ml-auto bg-amber-100 text-amber-800 text-[10px] px-1.5 py-0.5 rounded font-bold">
                  {businesses.length}
                </span>
              </button>

              <button
                id="admin-tab-groups"
                onClick={() => setAdminTab("groups")}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all ${
                  adminTab === "groups"
                    ? "bg-emerald-50 text-emerald-800 border-l-4 border-emerald-500 shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Sliders className="h-4 w-4 shrink-0 text-indigo-600" />
                <span>Customer Groups</span>
              </button>

              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-3 pt-4 mb-2">
                Loyalty & Growth
              </span>
              <button
                id="admin-tab-loyalty"
                onClick={() => setAdminTab("loyalty")}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all ${
                  adminTab === "loyalty"
                    ? "bg-emerald-50 text-emerald-800 border-l-4 border-emerald-500 shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Award className="h-4 w-4 shrink-0 text-indigo-600" />
                <span>Loyalty & Rewards</span>
              </button>

              <button
                id="admin-tab-referrals"
                onClick={() => setAdminTab("referrals")}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all ${
                  adminTab === "referrals"
                    ? "bg-emerald-50 text-emerald-800 border-l-4 border-emerald-500 shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Share2 className="h-4 w-4 shrink-0 text-violet-600" />
                <span>Referral Links</span>
              </button>

              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-3 pt-4 mb-2">
                Privacy & Developers
              </span>
              <button
                id="admin-tab-privacy"
                onClick={() => setAdminTab("privacy")}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all ${
                  adminTab === "privacy"
                    ? "bg-emerald-50 text-emerald-800 border-l-4 border-emerald-500 shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <ShieldAlert className="h-4 w-4 shrink-0 text-rose-600" />
                <span>Consent & Privacy</span>
              </button>

              <button
                id="admin-tab-audit-events"
                onClick={() => setAdminTab("audit-events")}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all ${
                  adminTab === "audit-events"
                    ? "bg-emerald-50 text-emerald-800 border-l-4 border-emerald-500 shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Sliders className="h-4 w-4 shrink-0 text-slate-600" />
                <span>Domain Outbox Events</span>
                <span className="ml-auto bg-slate-200 text-slate-700 text-[10px] px-1.5 py-0.5 rounded font-bold">
                  {outbox.length}
                </span>
              </button>

              {isSuperAdminDevMode !== false && (
                <button
                  id="admin-tab-api-simulator"
                  onClick={() => setAdminTab("api-simulator")}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-all ${
                    adminTab === "api-simulator"
                      ? "bg-emerald-50 text-emerald-800 border-l-4 border-emerald-500 shadow-xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  <FileCode className="h-4 w-4 shrink-0 text-blue-600" />
                  <span>REST API Gateway</span>
                </button>
              )}
            </div>

            {/* Quick Audit Indicator */}
            <div className="mt-8 bg-slate-900 text-slate-400 p-3 rounded-xl text-[10px] font-mono leading-relaxed border border-slate-800">
              <span className="text-emerald-400 font-bold block mb-1">● SERVICE REPORT</span>
              Identity Duplicates: <span className="text-white">0% (SSOT OK)</span><br />
              RBAC Policies: <span className="text-white">5 Active</span><br />
              Encryption: <span className="text-white">AES-256 Enabled</span>
            </div>
          </div>

          {/* Admin Workspace Content */}
          <div className="flex-1 p-6 space-y-6">
            {/* SUB-TAB: CUSTOMERS */}
            {adminTab === "customers" && (() => {
              // Extract unique branches
              const allBranchesSet = new Set<string>();
              identities.forEach(i => i.accessibleBranches.forEach(b => allBranchesSet.add(b)));
              const branchOptions = ["ALL", ...Array.from(allBranchesSet)];

              // Map master filter to role type
              const selectedRoleType: UserRole =
                masterRoleFilter === "Customers" ? "Customer" :
                masterRoleFilter === "Business Users" ? "Business User" :
                masterRoleFilter === "Suppliers" ? "Vendor" :
                masterRoleFilter === "Delivery Partners" ? "Delivery Partner" :
                masterRoleFilter === "Marketing Partners" ? "Marketing Partner" :
                masterRoleFilter === "Platform Staff" ? "Employee" : "Administrator";

              // Filter identities
              const filteredIdentities = identities.filter((ident) => {
                // Role match
                if (!ident.roles.includes(selectedRoleType)) return false;

                // Search query match
                const profile = profiles.find((p) => p.id === ident.id);
                const searchStr = `${ident.mobileNumber} ${ident.email || ""} ${profile?.name || ""} ${profile?.displayName || ""} ${ident.id}`.toLowerCase();
                if (searchQuery && !searchStr.includes(searchQuery.toLowerCase())) return false;

                // Branch filter match
                if (selectedBranchFilter !== "ALL" && !ident.accessibleBranches.includes(selectedBranchFilter)) return false;

                // Status match
                const statusRec = statuses.find((s) => s.id === ident.id);
                const status = statusRec ? statusRec.status : "Active";
                if (selectedStatusFilter !== "ALL" && status !== selectedStatusFilter) return false;

                return true;
              });

              return (
                <div className="space-y-6">
                  {/* Dynamic Master Cards (BR-018) */}
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3" id="master-user-role-counts">
                    {[
                      { key: "Customers", label: "Customers", role: "Customer", bg: "bg-emerald-50 text-emerald-800", border: "border-emerald-200" },
                      { key: "Business Users", label: "Business Users", role: "Business User", bg: "bg-blue-50 text-blue-800", border: "border-blue-200" },
                      { key: "Suppliers", label: "Suppliers", role: "Vendor", bg: "bg-amber-50 text-amber-800", border: "border-amber-200" },
                      { key: "Delivery Partners", label: "Delivery Partners", role: "Delivery Partner", bg: "bg-indigo-50 text-indigo-800", border: "border-indigo-200" },
                      { key: "Marketing Partners", label: "Marketing Partners", role: "Marketing Partner", bg: "bg-purple-50 text-purple-800", border: "border-purple-200" },
                      { key: "Platform Staff", label: "Platform Staff", role: "Employee", bg: "bg-rose-50 text-rose-800", border: "border-rose-200" },
                      { key: "Admin Users", label: "Admin Users", role: "Administrator", bg: "bg-slate-50 text-slate-800", border: "border-slate-200" },
                    ].map((m) => {
                      // Calculate counts
                      const mappedRole = m.role as UserRole;
                      const roleUsers = identities.filter((i) => i.roles.includes(mappedRole));
                      const totalCount = roleUsers.length;

                      const statusCounts = { Active: 0, Suspended: 0, Blocked: 0, Archived: 0, Pending: 0 };
                      roleUsers.forEach((u) => {
                        const sRec = statuses.find((s) => s.id === u.id);
                        const s = sRec ? sRec.status : "Active";
                        statusCounts[s] = (statusCounts[s] || 0) + 1;
                      });

                      const isActiveCard = masterRoleFilter === m.key;

                      return (
                        <button
                          key={m.key}
                          type="button"
                          id={`master-card-${m.key.toLowerCase().replace(/\s+/g, '-')}`}
                          onClick={() => setMasterRoleFilter(m.key as any)}
                          className={`p-3 rounded-2xl border text-left transition-all ${
                            isActiveCard
                              ? "bg-slate-900 border-slate-900 text-white shadow-md transform -translate-y-0.5"
                              : "bg-white border-slate-100 hover:border-slate-300 text-slate-800 shadow-xs"
                          }`}
                        >
                          <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded block text-center truncate ${
                            isActiveCard ? "bg-slate-800 text-white" : m.bg
                          }`}>
                            {m.label}
                          </span>
                          <div className="mt-2.5 font-mono text-base font-black tracking-tight flex items-baseline justify-between">
                            <span>Count:</span>
                            <span className="text-lg">{totalCount}</span>
                          </div>
                          <div className="mt-2 space-y-0.5 text-[8px] border-t border-slate-150/40 pt-1.5">
                            <div className="flex justify-between">
                              <span className="text-slate-400">Active:</span>
                              <span className="font-bold text-emerald-500">{statusCounts.Active}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-400">Suspended:</span>
                              <span className="font-bold text-amber-500">{statusCounts.Suspended}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-400">Blocked:</span>
                              <span className="font-bold text-rose-500">{statusCounts.Blocked}</span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Actions & Filters */}
                  <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder={`Search ${masterRoleFilter} by UUID, mobile number, email, or name...`}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white border border-slate-200 pl-9 pr-4 py-2 rounded-xl text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Branch:</span>
                        <select
                          value={selectedBranchFilter}
                          onChange={(e) => setSelectedBranchFilter(e.target.value)}
                          className="bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-bold focus:outline-none"
                        >
                          {branchOptions.map(b => (
                            <option key={b} value={b}>{b}</option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Status:</span>
                        <select
                          value={selectedStatusFilter}
                          onChange={(e) => setSelectedStatusFilter(e.target.value)}
                          className="bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-bold focus:outline-none"
                        >
                          <option value="ALL">All Statuses</option>
                          <option value="Active">Active Only</option>
                          <option value="Suspended">Suspended Only</option>
                          <option value="Blocked">Blocked Only</option>
                          <option value="Archived">Archived Only</option>
                        </select>
                      </div>

                      <button
                        type="button"
                        id="btn-create-identity-trigger"
                        onClick={() => setIsCreateModalOpen(true)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-1.5 rounded-xl flex items-center gap-1.5 shadow-sm transition-all shrink-0"
                      >
                        <Plus className="h-4 w-4" />
                        Register Identity
                      </button>
                    </div>
                  </div>

                  {/* Identity List Grid */}
                  <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-xs">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200">
                          <th className="px-4 py-3">Identity ID / contact</th>
                          <th className="px-4 py-3">profile name & alias</th>
                          <th className="px-4 py-3">mapped roles</th>
                          <th className="px-4 py-3">accessible branches</th>
                          <th className="px-4 py-3">status</th>
                          <th className="px-4 py-3 text-right">actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-150 text-xs">
                        {filteredIdentities.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-4 py-12 text-center text-slate-400 italic">
                              No identities found matching the filters.
                            </td>
                          </tr>
                        ) : (
                          filteredIdentities.map((ident) => {
                            const profile = profiles.find((p) => p.id === ident.id);
                            const statusRec = statuses.find((s) => s.id === ident.id);
                            const status = statusRec ? statusRec.status : "Active";

                            return (
                              <tr key={ident.id} className="hover:bg-slate-50/50 transition-all">
                                <td className="px-4 py-3 space-y-1">
                                  <div className="font-mono text-slate-500 text-[10px] select-all font-bold">{ident.id}</div>
                                  <div className="font-semibold flex items-center gap-1">
                                    <Phone className="h-3 w-3 text-slate-400" />
                                    <span>{ident.mobileNumber}</span>
                                  </div>
                                  {ident.email && (
                                    <div className="text-slate-400 flex items-center gap-1 text-[10px]">
                                      <Mail className="h-3 w-3" />
                                      <span>{ident.email}</span>
                                    </div>
                                  )}
                                </td>
                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-3">
                                    {profile?.avatarUrl ? (
                                      <img
                                        src={profile.avatarUrl}
                                        alt={profile.name}
                                        className="h-8 w-8 rounded-full border border-slate-200 object-cover shrink-0"
                                        referrerPolicy="no-referrer"
                                      />
                                    ) : (
                                      <div className="h-8 w-8 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center font-bold text-xs uppercase shrink-0">
                                        {profile?.name.charAt(0)}
                                      </div>
                                    )}
                                    <div>
                                      <div className="font-bold text-slate-800">{profile?.name}</div>
                                      <div className="text-slate-400 text-[10px]">
                                        Alias: {profile?.displayName || "N/A"} | DOB: {profile?.dob || "N/A"}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-4 py-3">
                                  <div className="flex flex-wrap gap-1 max-w-[200px]">
                                    {ident.roles.map((role) => (
                                      <span
                                        key={role}
                                        className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase ${
                                          role === ident.activeRole
                                            ? "bg-indigo-600 text-white"
                                            : "bg-slate-100 text-slate-600"
                                        }`}
                                      >
                                        {role}
                                      </span>
                                    ))}
                                  </div>
                                </td>
                                <td className="px-4 py-3 font-mono text-[10px] text-slate-500">
                                  {ident.accessibleBranches.join(", ")}
                                </td>
                                <td className="px-4 py-3">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                                      status === "Active"
                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                        : status === "Suspended"
                                        ? "bg-amber-50 text-amber-700 border border-amber-200"
                                        : "bg-rose-50 text-rose-700 border border-rose-200"
                                    }`}
                                  >
                                    {status}
                                  </span>
                                  {statusRec?.statusNotes && (
                                    <p className="text-[9px] text-slate-400 mt-0.5 max-w-[120px] truncate" title={statusRec.statusNotes}>
                                      {statusRec.statusNotes}
                                    </p>
                                  )}
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <button
                                    type="button"
                                    id={`view-profile-${ident.id}`}
                                    onClick={() => setSelectedIdentityIdForProfile(ident.id)}
                                    className="bg-slate-900 text-white hover:bg-slate-800 font-bold text-[10px] px-3 py-1.5 rounded-xl transition"
                                  >
                                    View profile
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* SLIDE-OVER DETAIL PROFILE PANEL (BR-018, BR-019, BR-017) */}
                  {selectedIdentityIdForProfile && (() => {
                    const ident = identities.find(i => i.id === selectedIdentityIdForProfile);
                    if (!ident) return null;
                    const profile = profiles.find(p => p.id === ident.id);
                    const statusRec = statuses.find(s => s.id === ident.id);
                    const currentStatus = statusRec ? statusRec.status : "Active";
                    const userAddresses = addresses.filter(a => a.identityId === ident.id);
                    const biz = businesses.find(b => b.identityId === ident.id);
                    const loyalty = loyaltyProfiles.find(l => l.id === ident.id);
                    const reward = rewardProfiles.find(r => r.id === ident.id);
                    const userOutbox = outbox.filter(e => JSON.stringify(e).includes(ident.id));

                    return (
                      <div className="fixed inset-y-0 right-0 w-full max-w-2xl bg-white shadow-2xl border-l border-slate-200 z-50 flex flex-col animate-slideOver" id="identity-profile-slideover">
                        {/* SlideOver Header */}
                        <div className="p-6 bg-slate-900 text-white flex justify-between items-center">
                          <div className="flex items-center gap-3">
                            {profile?.avatarUrl ? (
                              <img src={profile.avatarUrl} alt={profile.name} className="h-12 w-12 rounded-full border-2 border-emerald-500 object-cover" />
                            ) : (
                              <div className="h-12 w-12 bg-emerald-500 text-white rounded-full flex items-center justify-center font-bold text-lg uppercase">
                                {profile?.name.charAt(0)}
                              </div>
                            )}
                            <div>
                              <h3 className="font-bold text-base flex items-center gap-2">
                                {profile?.name}
                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                  currentStatus === "Active" ? "bg-emerald-500 text-white" :
                                  currentStatus === "Suspended" ? "bg-amber-500 text-white" : "bg-rose-500 text-white"
                                }`}>
                                  {currentStatus}
                                </span>
                              </h3>
                              <p className="text-slate-400 text-xs font-mono">{ident.id} • {ident.mobileNumber}</p>
                            </div>
                          </div>
                          <button 
                            type="button"
                            onClick={() => setSelectedIdentityIdForProfile(null)}
                            className="text-slate-400 hover:text-white p-2 rounded-xl bg-slate-800 transition"
                          >
                            <X className="h-5 w-5" />
                          </button>
                        </div>

                        {/* SlideOver Scrollable Body */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                          
                          {/* SECTION 1: BUSINESS LIFECYCLE (BR-017) */}
                          <div className="border border-slate-100 rounded-2xl p-4 bg-slate-50/50 space-y-4">
                            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                              <ShieldAlert className="h-4 w-4 text-rose-500" />
                              Identity Security & Lifecycle Management
                            </h4>
                            <p className="text-[11px] text-slate-500 leading-normal">
                              Manage account security, status lifecycles, and access limits. Deleting is prohibited to maintain complete financial audit logs. Change status dynamically with reason.
                            </p>
                            
                            <div className="flex flex-wrap gap-2 pt-1">
                              {["Active", "Suspended", "Blocked", "Archived"].map((st) => {
                                const isCurrent = currentStatus === st;
                                return (
                                  <button
                                    key={st}
                                    type="button"
                                    id={`status-btn-${st.toLowerCase()}`}
                                    onClick={() => {
                                      if (isCurrent) return;
                                      const reason = prompt(`MANDATORY: Enter reason for switching status to ${st}:`);
                                      if (reason === null) return;
                                      if (!reason.trim()) {
                                        alert("A valid reason is strictly mandatory to execute lifecycle changes!");
                                        return;
                                      }
                                      customerSdk.updateAccountStatus(ident.id, st as AccountStatus, reason, "id_lajo_admin");
                                      alert(`Identity status updated to ${st} successfully.`);
                                      forceUpdate();
                                    }}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                                      isCurrent
                                        ? "bg-slate-900 border-slate-900 text-white shadow-xs"
                                        : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"
                                    }`}
                                  >
                                    {st}
                                  </button>
                                );
                              })}
                            </div>

                            {currentStatus !== "Active" && (
                              <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200 text-xs text-amber-800 flex justify-between items-center">
                                <div className="space-y-1">
                                  <span className="font-bold">⚠️ Account is restricted ({currentStatus})</span>
                                  <p className="text-[10px] text-amber-700 font-mono">Reason: {statusRec?.statusNotes || "N/A"}</p>
                                </div>
                                <button
                                  type="button"
                                  id="restore-identity-btn"
                                  onClick={() => {
                                    const reason = prompt("MANDATORY: Enter restoration audit notes:");
                                    if (reason === null) return;
                                    if (!reason.trim()) {
                                      alert("Restoration canceled: Reason is mandatory!");
                                      return;
                                    }
                                    customerSdk.updateAccountStatus(ident.id, "Active", reason, "id_lajo_admin");
                                    alert("Identity successfully restored to Active status.");
                                    forceUpdate();
                                  }}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition shadow-sm"
                                >
                                  Restore Account
                                </button>
                              </div>
                            )}
                          </div>

                          {/* SECTION 2: DYNAMIC ROLE MAPPING (BR-019) */}
                          <div className="border border-slate-100 rounded-2xl p-4 bg-white space-y-4">
                            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                              <Lock className="h-4 w-4 text-indigo-600" />
                              Universal Identity Role Mapping
                            </h4>
                            <p className="text-[11px] text-slate-500 leading-normal">
                              An identity has One User ID but can dynamically assume multiple mapped roles. Check/uncheck roles below to modify authority. All changes are logged.
                            </p>

                            <div className="grid grid-cols-2 gap-3 pt-1">
                              {[
                                { role: "Customer", label: "Customer" },
                                { role: "Business User", label: "Business User" },
                                { role: "Vendor", label: "Supplier (Vendor)" },
                                { role: "Delivery Partner", label: "Delivery Partner" },
                                { role: "Marketing Partner", label: "Marketing Partner" },
                                { role: "Employee", label: "Platform Staff" },
                                { role: "Administrator", label: "Admin" },
                              ].map((item) => {
                                const hasRole = ident.roles.includes(item.role as any);
                                return (
                                  <label key={item.role} className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 cursor-pointer text-xs">
                                    <input 
                                      type="checkbox"
                                      className="rounded text-emerald-600 focus:ring-emerald-500"
                                      checked={hasRole}
                                      onChange={() => {
                                        let nextRoles = [...ident.roles];
                                        if (hasRole) {
                                          if (nextRoles.length === 1) {
                                            alert("An identity must possess at least one active mapping!");
                                            return;
                                          }
                                          nextRoles = nextRoles.filter(r => r !== item.role);
                                        } else {
                                          nextRoles.push(item.role as any);
                                        }

                                        const reason = prompt(`MANDATORY: Reason for updating role mappings to [${nextRoles.join(", ")}]:`);
                                        if (reason === null) return;
                                        if (!reason.trim()) {
                                          alert("Role mapping change canceled: Audit reason is mandatory!");
                                          return;
                                        }
                                        customerSdk.updateIdentityRoles(ident.id, nextRoles, reason, "id_lajo_admin");
                                        alert("Identity role mapping updated.");
                                        forceUpdate();
                                      }}
                                    />
                                    <div>
                                      <span className="font-bold text-slate-800">{item.label}</span>
                                      {ident.activeRole === item.role && (
                                        <span className="ml-1.5 px-1 bg-indigo-50 border border-indigo-200 text-indigo-700 text-[8px] font-black rounded uppercase">ACTIVE</span>
                                      )}
                                    </div>
                                  </label>
                                );
                              })}
                            </div>
                          </div>

                          {/* SECTION 3: BUSINESS PROFILE (IF APPLICABLE) */}
                          {ident.roles.includes("Business User") && (
                            <div className="border border-slate-100 rounded-2xl p-4 bg-blue-50/30 space-y-4">
                              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                                <Building className="h-4 w-4 text-blue-600" />
                                B2B Corporate Ledger Profile
                              </h4>
                              {biz ? (
                                <div className="space-y-3.5 text-xs text-slate-700">
                                  <div className="grid grid-cols-2 gap-3 font-mono text-[11px]">
                                    <div>
                                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Company Name</span>
                                      <span className="font-bold text-slate-800">{biz.businessName}</span>
                                    </div>
                                    <div>
                                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Business Type</span>
                                      <span className="font-bold text-slate-800">{biz.businessType}</span>
                                    </div>
                                    <div>
                                      <span className="text-[10px] font-bold text-slate-400 uppercase block">GSTIN Register</span>
                                      <span className="font-bold text-slate-800">{biz.gstin}</span>
                                    </div>
                                    <div>
                                      <span className="text-[10px] font-bold text-slate-400 uppercase block">PAN Verification</span>
                                      <span className="font-bold text-slate-800">{biz.pan}</span>
                                    </div>
                                    <div>
                                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Credit Limit Limit</span>
                                      <span className="font-bold text-emerald-700">₹{biz.creditLimit.toLocaleString()}</span>
                                    </div>
                                    <div>
                                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Net Days Terms</span>
                                      <span className="font-bold text-indigo-700">Net-{biz.creditTermDays} Days</span>
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                <div className="text-center py-4 bg-white border border-dashed border-slate-200 rounded-xl">
                                  <p className="text-xs text-slate-500 mb-2">Corporate Profile is empty or un-registered.</p>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedIdentityForBiz(ident.id);
                                      setIsBusinessModalOpen(true);
                                    }}
                                    className="px-3.5 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold shadow-xs hover:bg-blue-700 transition"
                                  >
                                    Register Corporate Ledger Profile
                                  </button>
                                </div>
                              )}
                            </div>
                          )}

                          {/* SECTION 4: LOYALTY PROFILE (IF APPLICABLE) */}
                          {ident.roles.includes("Customer") && (
                            <div className="border border-slate-100 rounded-2xl p-4 bg-emerald-50/20 space-y-4">
                              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                                <Award className="h-4 w-4 text-emerald-600" />
                                Loyalty & Rewards Ledger
                              </h4>
                              {loyalty ? (
                                <div className="space-y-4">
                                  <div className="grid grid-cols-3 gap-3">
                                    <div className="p-2.5 bg-white rounded-xl border border-slate-100 text-center">
                                      <span className="text-[9px] font-bold text-slate-400 block uppercase">Current Tier</span>
                                      <span className="font-black text-emerald-700 text-sm font-mono">{loyalty.tier}</span>
                                    </div>
                                    <div className="p-2.5 bg-white rounded-xl border border-slate-100 text-center">
                                      <span className="text-[9px] font-bold text-slate-400 block uppercase">Points Balance</span>
                                      <span className="font-black text-slate-800 text-sm font-mono">{loyalty.currentPoints} Pts</span>
                                    </div>
                                    <div className="p-2.5 bg-white rounded-xl border border-slate-100 text-center">
                                      <span className="text-[9px] font-bold text-slate-400 block uppercase">Wallet Balance</span>
                                      <span className="font-black text-slate-800 text-sm font-mono">₹{reward?.rewardBalance || 0}</span>
                                    </div>
                                  </div>

                                  <div className="p-3 border border-slate-150 rounded-xl bg-white space-y-2">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Quick points Accrual Ledger Entry</span>
                                    <div className="flex gap-2">
                                      <input 
                                        type="number" 
                                        placeholder="e.g. 100" 
                                        className="border border-slate-200 rounded-lg px-2 py-1 text-xs font-mono font-bold w-24 focus:outline-none"
                                        id="quick-pts-input"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const el = document.getElementById("quick-pts-input") as HTMLInputElement;
                                          const val = parseInt(el?.value || "", 10);
                                          if (!val || isNaN(val)) return;
                                          customerSdk.accruePoints(ident.id, val, "Special Platform Admin promotion bonus entry");
                                          alert(`Accrued ${val} points successfully.`);
                                          el.value = "";
                                          forceUpdate();
                                        }}
                                        className="bg-emerald-600 text-white rounded-lg text-[10px] font-black px-3 py-1 uppercase hover:bg-emerald-700"
                                      >
                                        Accrue Points
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                <p className="text-slate-400 text-xs italic">Loyalty profile not bootstrapped.</p>
                              )}
                            </div>
                          )}

                          {/* SECTION 5: ADDRESS DIRECTORY */}
                          <div className="border border-slate-100 rounded-2xl p-4 bg-white space-y-4">
                            <div className="flex justify-between items-center">
                              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                                <MapPin className="h-4 w-4 text-indigo-500" />
                                Registered Address Directory ({userAddresses.length})
                              </h4>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedIdentityForAddress(ident.id);
                                  setIsAddressModalOpen(true);
                                }}
                                className="text-[10px] font-extrabold text-emerald-600 hover:underline"
                              >
                                + Add Address
                              </button>
                            </div>

                            {userAddresses.length === 0 ? (
                              <p className="text-slate-400 text-xs italic py-2">No physical shipping address registered.</p>
                            ) : (
                              <div className="grid grid-cols-1 gap-2">
                                {userAddresses.map((addr) => (
                                  <div key={addr.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs space-y-1">
                                    <div className="flex justify-between font-bold text-slate-800">
                                      <span>Type: {addr.type}</span>
                                      {addr.isDefault && (
                                        <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[8px] border border-emerald-200">DEFAULT</span>
                                      )}
                                    </div>
                                    <p className="text-slate-600">{addr.addressLine1}, {addr.addressLine2}</p>
                                    <p className="text-slate-500 font-mono text-[10px]">{addr.city}, {addr.state} - {addr.pincode}</p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* SECTION 6: REAL-TIME AUDIT LOGS TRAIL */}
                          <div className="border border-slate-100 rounded-2xl p-4 bg-slate-900 text-slate-300 space-y-4">
                            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                              <Database className="h-4 w-4 text-emerald-400" />
                              Immutable Audit Logs & Outbox Stream
                            </h4>
                            <p className="text-[10px] text-slate-400 leading-normal font-mono">
                              Events recorded in Transactional Outbox for distributed consensus. Filtered by Identity ID.
                            </p>

                            {userOutbox.length === 0 ? (
                              <p className="text-slate-500 text-[10px] font-mono italic">No events generated yet.</p>
                            ) : (
                              <div className="space-y-2.5 max-h-56 overflow-y-auto font-mono text-[9px] pr-1" id="identity-audits">
                                {userOutbox.map((evt) => (
                                  <div key={evt.eventId} className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                                    <div className="flex justify-between items-center text-slate-400">
                                      <span className="text-emerald-400 font-bold">{evt.eventName}</span>
                                      <span>{new Date(evt.occurredOn || evt.timestamp).toLocaleTimeString()}</span>
                                    </div>
                                    <div className="text-[8px] text-slate-500 overflow-x-auto truncate">
                                      {JSON.stringify(evt)}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                        </div>
                      </div>
                    );
                  })()}
                </div>
              );
            })()}

            {/* SUB-TAB: BUSINESS ACCOUNTS */}
            {adminTab === "businesses" && (
              <div className="space-y-6 animate-fadeIn">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex justify-between items-center">
                  <div className="text-xs text-slate-600 font-medium">
                    Enterprise B2B Business Accounts are separate identity profiles mapped dynamically for credit limits & Wholesaler trade.
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {businesses.map((biz) => {
                    const ident = identities.find((i) => i.id === biz.identityId);
                    const profile = profiles.find((p) => p.id === biz.identityId);

                    return (
                      <div key={biz.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
                        <div className="flex justify-between items-start">
                          <div className="space-y-1">
                            <span className="bg-amber-100 text-amber-800 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded">
                              {biz.businessType}
                            </span>
                            <h3 className="text-sm font-bold text-slate-800 mt-1">{biz.businessName}</h3>
                            <p className="text-[10px] text-slate-400">Mapped Identity: {profile?.name} ({ident?.mobileNumber})</p>
                          </div>
                          <div className="font-mono text-xs text-right space-y-1">
                            <span className="text-slate-400 text-[10px] block font-sans">CREDIT LIMIT</span>
                            <span className="font-bold text-slate-800">₹{biz.creditLimit.toLocaleString()}</span>
                            <span className="text-[10px] text-slate-400 block font-sans">{biz.creditTermDays} Net Days</span>
                          </div>
                        </div>

                        <div className="border-t border-slate-100 pt-3 grid grid-cols-2 gap-2 text-[10px]">
                          <div>
                            <span className="text-slate-400 uppercase font-semibold">GSTIN Number</span>
                            <p className="font-mono text-slate-700 font-medium">{biz.gstin || "NOT APPLICABLE"}</p>
                          </div>
                          <div>
                            <span className="text-slate-400 uppercase font-semibold">PAN Card</span>
                            <p className="font-mono text-slate-700 font-medium">{biz.pan || "NOT APPLICABLE"}</p>
                          </div>
                        </div>

                        <div className="flex justify-between items-center text-[10px] bg-slate-50 p-2 rounded-lg text-slate-500 font-mono">
                          <span>OPTIMISTIC VERSION: {biz.version}</span>
                          <span>TENANT: {biz.tenantId}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SUB-TAB: GROUPS */}
            {adminTab === "groups" && (
              <div className="space-y-6 animate-fadeIn">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-600">
                  Configure macro segment discount tiers for different user identities. Order services read this via SDK during checkout calculation.
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {groups.map((grp) => (
                    <div key={grp.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 relative overflow-hidden">
                      <div className="absolute right-0 top-0 h-16 w-16 bg-slate-50 rounded-bl-full flex items-center justify-center font-black text-slate-300 text-lg">
                        %
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-sm font-black text-slate-800">{grp.name} Group</h4>
                        <p className="text-[11px] text-slate-400 leading-relaxed">{grp.description}</p>
                      </div>

                      <div className="border-t border-slate-100 pt-3 grid grid-cols-2 gap-2 font-mono text-xs">
                        <div>
                          <span className="text-[9px] text-slate-400 font-sans block uppercase">Discount</span>
                          <span className="font-bold text-emerald-600">{grp.discountPercentage}% Off</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 font-sans block uppercase">Min Monthly Spend</span>
                          <span className="font-bold text-slate-800">₹{grp.minimumMonthlySpend.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SUB-TAB: LOYALTY & REWARDS */}
            {adminTab === "loyalty" && (
              <div className="space-y-6 animate-fadeIn">
                <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200">
                        <th className="px-4 py-3">Customer Identity</th>
                        <th className="px-4 py-3">Membership Tier</th>
                        <th className="px-4 py-3">Active Wallet Reward Points</th>
                        <th className="px-4 py-3">Lifetime Points</th>
                        <th className="px-4 py-3">Accrual Expiry Policy</th>
                        <th className="px-4 py-3 text-right">Loyalty History Ledger</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {loyaltyProfiles.map((lp) => {
                        const profile = profiles.find((p) => p.id === lp.id);
                        const reward = rewardProfiles.find((r) => r.id === lp.id);

                        return (
                          <tr key={lp.id} className="hover:bg-slate-50/50">
                            <td className="px-4 py-3.5">
                              <div className="font-bold text-slate-800">{profile?.name}</div>
                              <div className="text-slate-400 text-[10px] font-mono">{lp.id}</div>
                            </td>
                            <td className="px-4 py-3.5">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider ${
                                  lp.tier === "Platinum"
                                    ? "bg-violet-100 text-violet-800 border border-violet-300"
                                    : lp.tier === "Gold"
                                    ? "bg-amber-100 text-amber-800 border border-amber-300"
                                    : lp.tier === "Silver"
                                    ? "bg-slate-100 text-slate-800 border border-slate-300"
                                    : "bg-orange-100 text-orange-800 border border-orange-300"
                                }`}
                              >
                                {lp.tier}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 font-bold text-emerald-600 font-mono">
                              {lp.currentPoints} Points
                            </td>
                            <td className="px-4 py-3.5 font-mono text-slate-600">
                              {lp.lifetimePoints} Points
                            </td>
                            <td className="px-4 py-3.5 text-slate-500 italic text-[11px]">
                              {lp.expiryRules}
                            </td>
                            <td className="px-4 py-3.5 text-right font-mono text-[10px] text-indigo-600">
                              {reward?.rewardHistory.length || 0} Ledger Entry/s
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SUB-TAB: REFERRALS */}
            {adminTab === "referrals" && (
              <div className="space-y-6 animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {customerSdk.getReferrals().map((ref) => {
                    const profile = profiles.find((p) => p.id === ref.identityId);

                    return (
                      <div key={ref.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="text-sm font-bold text-slate-800">{profile?.name}</h4>
                            <p className="text-[10px] text-slate-400 font-mono">Owner Identity: {ref.identityId}</p>
                          </div>
                          <div className="bg-indigo-50 border border-indigo-200 text-indigo-700 font-mono font-black px-2.5 py-1 rounded text-xs uppercase tracking-wider">
                            {ref.referralCode}
                          </div>
                        </div>

                        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 flex justify-between items-center text-[11px]">
                          <span className="font-mono text-slate-600 text-[10px] truncate max-w-[240px]" title={ref.referralLink}>
                            {ref.referralLink}
                          </span>
                          <button
                            onClick={() => alert("Copied referral mock link!")}
                            className="text-indigo-600 font-bold hover:underline shrink-0"
                          >
                            Copy Link
                          </button>
                        </div>

                        <div className="space-y-2">
                          <span className="text-[9px] text-slate-400 uppercase font-bold tracking-wider block">Invite Tracking Log</span>
                          {ref.inviteHistory.length === 0 ? (
                            <p className="text-[11px] text-slate-400 italic">No invite activity logged yet.</p>
                          ) : (
                            <div className="space-y-1">
                              {ref.inviteHistory.map((inv, idx) => (
                                <div key={idx} className="flex justify-between items-center bg-slate-50/50 p-2 rounded border border-slate-100 text-[11px]">
                                  <span className="font-mono text-slate-700">{inv.invitedEmailOrMobile}</span>
                                  <span className="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-1.5 py-0.5 rounded">
                                    {inv.status}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SUB-TAB: PRIVACY & CONSENT */}
            {adminTab === "privacy" && (
              <div className="space-y-6 animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Privacy Data requests */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                      <ShieldAlert className="h-4.5 w-4.5 text-rose-600" />
                      <h4 className="text-sm font-black text-slate-800">EU-GDPR / Digital Personal Data Protection Act Compliance</h4>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed">
                      Track legal user consent and process "Right to be Forgotten" deactivation or anonymization pipelines.
                    </p>

                    <div className="space-y-3">
                      {privacyRecords.map((priv) => {
                        const profile = profiles.find((p) => p.id === priv.id);
                        return (
                          <div key={priv.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                            <div>
                              <div className="font-bold text-slate-800 text-xs">{profile?.name}</div>
                              <div className="text-[10px] text-slate-400">Anonymized: {priv.isDataAnonymized ? "Yes" : "No"} | Audit Date: {priv.lastRetentionAuditDate}</div>
                            </div>
                            <div className="flex gap-1.5 self-stretch sm:self-auto">
                              <button
                                onClick={() => handlePrivacyAction(priv.id, "export")}
                                className="flex-1 sm:flex-none bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-bold text-[10px] px-2.5 py-1.5 rounded-lg"
                              >
                                Export Data
                              </button>
                              <button
                                onClick={() => handlePrivacyAction(priv.id, "delete")}
                                className="flex-1 sm:flex-none bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-[10px] px-2.5 py-1.5 rounded-lg"
                              >
                                Forget/Delete
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Consent Register */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                      <Sliders className="h-4.5 w-4.5 text-indigo-600" />
                      <h4 className="text-sm font-black text-slate-800">Legal Acceptance Audit Trail</h4>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed">
                      Maintains persistent timestamps of terms of service and marketing consent, tracking active signoff IP addresses.
                    </p>

                    <div className="space-y-3">
                      {consents.map((con) => {
                        const profile = profiles.find((p) => p.id === con.identityId);
                        return (
                          <div key={con.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-slate-800 text-xs">{profile?.name}</span>
                              <span className="text-[9px] text-slate-400 font-mono">ID: {con.id}</span>
                            </div>

                            <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono text-slate-600">
                              <div className="flex items-center gap-1">
                                <span className={con.termsAccepted ? "text-emerald-600 font-bold" : "text-rose-500"}>
                                  ✓ Terms Accepted
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <span className={con.privacyAccepted ? "text-emerald-600 font-bold" : "text-rose-500"}>
                                  ✓ Privacy Accepted
                                </span>
                              </div>
                            </div>

                            {con.auditTrail.length > 0 && (
                              <div className="border-t border-slate-200/60 pt-2 text-[9px] text-slate-400">
                                <span className="font-bold text-slate-600 block uppercase mb-0.5">Audit Stamp</span>
                                <div>{con.auditTrail[0].action}</div>
                                <div className="font-mono text-[8px] mt-0.5">{con.auditTrail[0].timestamp} (IP: {con.auditTrail[0].ipAddress})</div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-TAB: AUDIT DOMAIN OUTBOX EVENTS */}
            {adminTab === "audit-events" && (
              <div className="space-y-6 animate-fadeIn">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex justify-between items-center">
                  <div className="text-xs text-slate-600">
                    The Domain Outbox Pattern captures identity lifecycle events reliably, ready to be dispatched to ERP or Notifications engines.
                  </div>
                  <button
                    onClick={() => {
                      customerSdk.saveOutboxEvents([]);
                      forceUpdate();
                    }}
                    className="text-rose-600 hover:underline text-xs font-bold"
                  >
                    Clear History
                  </button>
                </div>

                <div className="bg-slate-900 rounded-xl overflow-hidden shadow-sm border border-slate-800">
                  <div className="bg-slate-800 px-4 py-3 flex justify-between items-center border-b border-slate-700">
                    <div className="flex items-center gap-2">
                      <Database className="h-4 w-4 text-amber-400" />
                      <span className="text-xs font-bold text-slate-200 font-mono">Identity_Domain_Outbox_Ledger</span>
                    </div>
                    <span className="text-[10px] font-bold bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded font-mono">
                      SSOT ACTIVE
                    </span>
                  </div>

                  <div className="p-4 space-y-3 font-mono text-xs max-h-[420px] overflow-y-auto">
                    {outbox.length === 0 ? (
                      <p className="text-slate-500 italic text-center py-6">No outbound events emitted. Complete profile or identity changes above.</p>
                    ) : (
                      outbox.map((evt) => (
                        <div key={evt.eventId} className="bg-slate-950 p-3.5 rounded border border-slate-800 space-y-2">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-[10px]">
                            <span className="text-emerald-400 font-black">
                              ➡ EVENT: {evt.eventName}
                            </span>
                            <span className="text-slate-500">
                              ID: {evt.eventId} | Occurred: {evt.occurredOn}
                            </span>
                          </div>
                          <pre className="text-slate-300 text-[11px] overflow-x-auto bg-slate-900/60 p-2.5 rounded border border-slate-800">
                            {JSON.stringify(evt, null, 2)}
                          </pre>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* SUB-TAB: REST API SIMULATOR */}
            {adminTab === "api-simulator" && (
              <div className="space-y-6 animate-fadeIn">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Request Builder */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                      <FileCode className="h-4.5 w-4.5 text-blue-600" />
                      <h4 className="text-sm font-black text-slate-800">REST Client Request Sandbox</h4>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">HTTP Method & Endpoints</label>
                        <div className="flex gap-2">
                          <select
                            value={simMethod}
                            onChange={(e) => setSimMethod(e.target.value as any)}
                            className="bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-xs font-black text-slate-800 focus:outline-none"
                          >
                            <option value="GET">GET</option>
                            <option value="POST">POST</option>
                            <option value="PUT">PUT</option>
                            <option value="DELETE">DELETE</option>
                          </select>
                          <input
                            type="text"
                            value={simUrl}
                            onChange={(e) => setSimUrl(e.target.value)}
                            className="flex-1 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-xs font-mono focus:outline-none"
                          />
                        </div>
                      </div>

                      {["POST", "PUT"].includes(simMethod) && (
                        <div>
                          <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Request JSON Body</label>
                          <textarea
                            value={simPayload}
                            onChange={(e) => setSimPayload(e.target.value)}
                            rows={6}
                            className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl text-xs font-mono focus:outline-none"
                          />
                        </div>
                      )}

                      <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 space-y-1.5 text-[11px] text-slate-500">
                        <span className="font-bold text-slate-700 uppercase block text-[9px] tracking-wider">Example Endpoints Supported:</span>
                        <code className="block text-[10px] bg-slate-100 p-1 rounded font-mono">GET /api/v1/customers</code>
                        <code className="block text-[10px] bg-slate-100 p-1 rounded font-mono">GET /api/v1/customers/id_aarav_sharma</code>
                        <code className="block text-[10px] bg-slate-100 p-1 rounded font-mono">PUT /api/v1/customers/id_aarav_sharma</code>
                      </div>

                      <button
                        onClick={handleRunApiSimulation}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 shadow-sm shadow-blue-150 transition-all"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Execute API Request
                      </button>
                    </div>
                  </div>

                  {/* Response Client Terminal */}
                  <div className="bg-slate-900 rounded-xl overflow-hidden border border-slate-800 flex flex-col min-h-[420px]">
                    <div className="bg-slate-800 px-4 py-3 border-b border-slate-700 flex justify-between items-center text-xs font-mono text-slate-200">
                      <span>HTTP_API_RESPONSE_STREAM</span>
                      {simResponse && (
                        <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                          simResponse.status >= 200 && simResponse.status < 300
                            ? "bg-emerald-500/20 text-emerald-400"
                            : "bg-rose-500/20 text-rose-400"
                        }`}>
                          HTTP {simResponse.status} {simResponse.statusText}
                        </span>
                      )}
                    </div>

                    <div className="flex-1 p-4 font-mono text-xs overflow-y-auto space-y-3">
                      {simResponse ? (
                        <div className="space-y-4">
                          <div className="space-y-1">
                            <span className="text-[10px] text-slate-500 uppercase font-black block">Response Headers:</span>
                            <pre className="text-slate-400 bg-slate-950/40 p-2.5 rounded text-[10px] border border-slate-800">
                              {JSON.stringify(simResponse.headers, null, 2)}
                            </pre>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[10px] text-slate-500 uppercase font-black block">Response Payload JSON:</span>
                            <pre className="text-slate-200 bg-slate-950/60 p-3 rounded text-[11px] border border-slate-800 overflow-x-auto">
                              {JSON.stringify(simResponse.body, null, 2)}
                            </pre>
                          </div>
                        </div>
                      ) : (
                        <div className="text-slate-500 italic text-center py-16">
                          Send a simulated API request using the controls on the left to inspect server responses.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* 3. CUSTOMER END-USER MOCK APP VIEW */
        <div className="p-6 bg-slate-100 flex flex-col md:flex-row gap-6 min-h-[580px]">
          {/* Mock Smartphone Frame */}
          <div className="w-full md:w-[360px] bg-white border-8 border-slate-900 rounded-[36px] shadow-2xl shrink-0 overflow-hidden flex flex-col relative aspect-[9/19]">
            {/* Phone Notch */}
            <div className="bg-slate-900 h-6 w-full flex justify-center items-end relative shrink-0">
              <div className="bg-black h-4 w-32 rounded-b-xl absolute top-0"></div>
            </div>

            {/* Simulated App Header */}
            <div className="bg-gradient-to-r from-indigo-900 to-indigo-700 text-white px-4 py-3.5 flex justify-between items-center relative shrink-0">
              <div>
                <span className="text-[10px] font-black uppercase text-indigo-200 block tracking-widest">Lajo Member APP</span>
                <h3 className="text-xs font-bold leading-tight">My Identity Wallet</h3>
              </div>
              <div className="flex gap-1">
                <select
                  value={simulatedCustomerId}
                  onChange={(e) => setSimulatedCustomerId(e.target.value)}
                  className="bg-indigo-850 border-none text-[10px] font-black rounded-lg px-2 py-1 text-white focus:outline-none"
                >
                  {identities.map((id) => {
                    const prof = profiles.find((p) => p.id === id.id);
                    return <option key={id.id} value={id.id}>{prof?.name || id.id}</option>;
                  })}
                </select>
              </div>
            </div>

            {/* Simulated App Screen Workspace */}
            <div className="flex-1 overflow-y-auto bg-slate-50 p-4 space-y-4 text-xs">
              {/* Profile Overview Card */}
              <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-xs space-y-3">
                <div className="flex items-center gap-3">
                  {simulatedProfile?.avatarUrl ? (
                    <img
                      src={simulatedProfile.avatarUrl}
                      alt={simulatedProfile.name}
                      className="h-12 w-12 rounded-full object-cover border border-indigo-100"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="h-12 w-12 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center font-bold text-lg">
                      {simulatedProfile?.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">{simulatedProfile?.name}</h4>
                    <p className="text-[10px] text-slate-400 font-mono">{simulatedProfile?.id}</p>
                  </div>
                </div>

                <div className="bg-indigo-50/60 p-2.5 rounded-xl border border-indigo-100/60 flex justify-between items-center text-[11px]">
                  <span className="text-indigo-900 font-semibold">Active Account Status:</span>
                  <span className="font-bold bg-indigo-200 text-indigo-800 px-2 py-0.5 rounded text-[10px]">
                    {simulatedIdentity?.activeRole || "Customer"}
                  </span>
                </div>
              </div>

              {/* Sub-navigation pills within Customer App */}
              <div className="flex gap-1 overflow-x-auto py-1 shrink-0 scrollbar-none">
                <button
                  onClick={() => setCustomerAppTab("profile")}
                  className={`px-3 py-1.5 rounded-full font-bold text-[10px] shrink-0 transition-all ${
                    customerAppTab === "profile" ? "bg-indigo-600 text-white" : "bg-white text-slate-600 border border-slate-200"
                  }`}
                >
                  Identity & DOB
                </button>
                <button
                  onClick={() => setCustomerAppTab("addresses")}
                  className={`px-3 py-1.5 rounded-full font-bold text-[10px] shrink-0 transition-all ${
                    customerAppTab === "addresses" ? "bg-indigo-600 text-white" : "bg-white text-slate-600 border border-slate-200"
                  }`}
                >
                  Addresses
                </button>
                <button
                  onClick={() => setCustomerAppTab("wallet-rewards")}
                  className={`px-3 py-1.5 rounded-full font-bold text-[10px] shrink-0 transition-all ${
                    customerAppTab === "wallet-rewards" ? "bg-indigo-600 text-white" : "bg-white text-slate-600 border border-slate-200"
                  }`}
                >
                  Points & Refer
                </button>
                <button
                  onClick={() => setCustomerAppTab("favorites-lists")}
                  className={`px-3 py-1.5 rounded-full font-bold text-[10px] shrink-0 transition-all ${
                    customerAppTab === "favorites-lists" ? "bg-indigo-600 text-white" : "bg-white text-slate-600 border border-slate-200"
                  }`}
                >
                  Favorites
                </button>
                <button
                  onClick={() => setCustomerAppTab("preferences-consents")}
                  className={`px-3 py-1.5 rounded-full font-bold text-[10px] shrink-0 transition-all ${
                    customerAppTab === "preferences-consents" ? "bg-indigo-600 text-white" : "bg-white text-slate-600 border border-slate-200"
                  }`}
                >
                  Permissions
                </button>
              </div>

              {/* Mobile Content Area */}
              <div className="space-y-3 min-h-[180px]">
                {customerAppTab === "profile" && (
                  <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-xs space-y-3">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Demographic Identity</span>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="text-slate-400">Mobile Number:</span>
                        <span className="font-bold font-mono">{simulatedIdentity?.mobileNumber}</span>
                      </div>
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="text-slate-400">Recovery Email:</span>
                        <span className="font-medium text-slate-800">{simulatedIdentity?.email || "NOT DECLARED"}</span>
                      </div>
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="text-slate-400">Gender Identity:</span>
                        <span className="font-medium text-slate-800">{simulatedProfile?.gender || "NOT SET"}</span>
                      </div>
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="text-slate-400">Date of Birth:</span>
                        <span className="font-medium text-slate-800">{simulatedProfile?.dob || "NOT SET"}</span>
                      </div>
                    </div>
                  </div>
                )}

                {customerAppTab === "addresses" && (
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Saved Addresses</span>
                    </div>

                    {simulatedAddressList.length === 0 ? (
                      <p className="text-slate-400 text-center italic py-4 bg-white border border-slate-200 rounded-2xl">
                        No address registered. Use the Admin Portal to add address.
                      </p>
                    ) : (
                      simulatedAddressList.map((addr) => (
                        <div key={addr.id} className="bg-white border border-slate-200 p-3.5 rounded-2xl shadow-xs space-y-1.5 relative">
                          <div className="flex justify-between items-center">
                            <span className="font-black text-xs text-slate-800">{addr.type} Address</span>
                            {addr.isDefault && (
                              <span className="bg-indigo-50 text-indigo-700 text-[8px] font-black uppercase px-2 py-0.5 rounded border border-indigo-100">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-600 leading-tight">
                            {addr.addressLine1}, {addr.addressLine2 && addr.addressLine2 + ", "}{addr.city}, {addr.state} - {addr.pincode}
                          </p>
                          <div className="flex items-center gap-1">
                            <span className={`h-1.5 w-1.5 rounded-full ${addr.isServiceZoneValid ? "bg-emerald-500" : "bg-rose-500"}`}></span>
                            <span className="text-[9px] text-slate-400 font-bold">
                              {addr.isServiceZoneValid ? "Delivering within this Service Zone" : "Service Zone restriction"}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {customerAppTab === "wallet-rewards" && (
                  <div className="space-y-3">
                    <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-4 rounded-2xl space-y-2 relative overflow-hidden">
                      <Award className="absolute right-3 top-3 h-10 w-10 text-indigo-500/30" />
                      <div>
                        <span className="text-[10px] font-bold text-indigo-200 uppercase tracking-widest block">Accrued Rewards Balance</span>
                        <h3 className="text-2xl font-black mt-1 font-mono">{simulatedLoyalty?.currentPoints || 0}</h3>
                      </div>
                      <div className="flex justify-between items-center text-[10px] border-t border-indigo-800 pt-2 text-indigo-200">
                        <span>Tier Level: <strong className="text-amber-300 uppercase">{simulatedLoyalty?.tier}</strong></span>
                        <span>Lifetime Accumulated: {simulatedLoyalty?.lifetimePoints}</span>
                      </div>
                    </div>

                    <div className="bg-white border border-slate-200 p-4 rounded-2xl space-y-2">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Referral Program</span>
                      <div className="flex justify-between items-center bg-slate-50 p-2 rounded-xl border border-slate-200">
                        <span className="font-mono text-indigo-700 font-bold text-[11px]">LAJO-REF-{simulatedProfile?.displayName?.toUpperCase()}</span>
                        <button onClick={() => alert("Copied Code")} className="text-indigo-600 font-bold text-[10px] hover:underline">Copy Code</button>
                      </div>
                    </div>
                  </div>
                )}

                {customerAppTab === "favorites-lists" && (
                  <div className="space-y-2">
                    <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-xs space-y-2">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">My Shopping Lists</span>
                      {simulatedSavedLists.length === 0 ? (
                        <div className="text-center py-2 space-y-2">
                          <p className="text-[11px] text-slate-400 italic">No shopping lists found.</p>
                          <button
                            onClick={() => handleCreateSampleList(simulatedCustomerId)}
                            className="bg-indigo-550 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg"
                          >
                            + Populate Sample List
                          </button>
                        </div>
                      ) : (
                        simulatedSavedLists.map((lst) => (
                          <div key={lst.id} className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-slate-800">{lst.listName}</span>
                              <span className="text-[9px] font-bold bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded">
                                {lst.listType}
                              </span>
                            </div>
                            <div className="space-y-1">
                              {lst.items.map((item, index) => (
                                <div key={index} className="flex justify-between text-[11px] text-slate-600 font-mono">
                                  <span>{item.sku}</span>
                                  <span>x{item.quantity}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-xs space-y-2">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Favorite Products</span>
                      <div className="flex gap-1.5 flex-wrap">
                        {["prod_apple_fresh", "prod_amul_butter"].map((prodId) => {
                          const isFav = simulatedFavs?.favoriteProducts.includes(prodId);
                          return (
                            <button
                              key={prodId}
                              onClick={() => handleToggleFavProduct(simulatedCustomerId, prodId)}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold border transition-all ${
                                isFav
                                  ? "bg-rose-50 text-rose-700 border-rose-200"
                                  : "bg-slate-50 text-slate-500 border-slate-200"
                              }`}
                            >
                              <Heart className={`h-3 w-3 ${isFav ? "fill-rose-500 text-rose-500" : ""}`} />
                              {prodId === "prod_apple_fresh" ? "Fresh Apples" : "Amul Butter"}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {customerAppTab === "preferences-consents" && (
                  <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-xs space-y-3">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Communication Preferences</span>
                    <div className="space-y-3 pt-1">
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="font-bold text-slate-800">SMS Alerts</span>
                          <p className="text-[9px] text-slate-400">Critical transactional text messages</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={simulatedPrefs?.smsEnabled || false}
                          onChange={() => handlePreferenceToggle(simulatedCustomerId, "sms")}
                          className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                        />
                      </div>
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="font-bold text-slate-800">Email Newsletters</span>
                          <p className="text-[9px] text-slate-400">Marketing & invoice summaries</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={simulatedPrefs?.emailEnabled || false}
                          onChange={() => handlePreferenceToggle(simulatedCustomerId, "email")}
                          className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                        />
                      </div>
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="font-bold text-slate-800">WhatsApp Dispatch Updates</span>
                          <p className="text-[9px] text-slate-400">Direct courier tracking details</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={simulatedPrefs?.whatsAppEnabled || false}
                          onChange={() => handlePreferenceToggle(simulatedCustomerId, "whatsApp")}
                          className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Smartphone Home Indicator Bar */}
            <div className="bg-slate-900 h-6 w-full flex justify-center items-center shrink-0">
              <div className="bg-slate-700 h-1 w-24 rounded-full"></div>
            </div>
          </div>

          {/* Integration & Architectural Explanatory Board */}
          <div className="flex-1 space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Settings className="h-4.5 w-4.5 text-indigo-600 animate-spin-slow" />
                <h4 className="text-sm font-black text-slate-800">Platform Cross-SDK Architecture Integration</h4>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed">
                The Customer & Identity Engine represents the strict <strong>Single Source of Truth</strong>. 
                Other modules (Checkout, Shipping, Payments) retrieve profile states, group discounts, and zone service-validity strictly via the following SDK architecture:
              </p>

              <div className="space-y-3 text-xs font-mono">
                <div className="bg-indigo-50/50 p-3 rounded-xl border border-indigo-100 space-y-1.5">
                  <span className="font-sans font-bold text-indigo-900 text-[11px] block">1. Orders SDK Inter-Op</span>
                  <p className="font-sans text-[11px] text-slate-500">During checkout, the Orders engine calls Customer SDK to fetch Group & VIP pricing privileges:</p>
                  <code className="text-[10px] bg-slate-950 text-slate-200 p-2 rounded block whitespace-pre-wrap">
                    {"const grp = customerSdk.getGroups().find(g => g.name === customer.group);"}<br />
                    {"const discountedTotal = checkoutTotal * (1 - grp.discountPercentage / 100);"}
                  </code>
                </div>

                <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100 space-y-1.5">
                  <span className="font-sans font-bold text-emerald-900 text-[11px] block">2. Delivery SDK / Address Routing</span>
                  <p className="font-sans text-[11px] text-slate-500">The Delivery module verifies pincode zone limits against the user's default registered Address Entity:</p>
                  <code className="text-[10px] bg-slate-950 text-slate-200 p-2 rounded block whitespace-pre-wrap">
                    {"const address = customerSdk.getAddresses().find(a => a.identityId === custId && a.isDefault);"}<br />
                    {"if (!address.isServiceZoneValid) throw new Error(\"OUT_OF_SERVICE_ZONE\");"}
                  </code>
                </div>

                <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-100 space-y-1.5">
                  <span className="font-sans font-bold text-amber-900 text-[11px] block">3. Notification & Preferences Linkage</span>
                  <p className="font-sans text-[11px] text-slate-500">Dispatch triggers check communication preferences before routing payloads:</p>
                  <code className="text-[10px] bg-slate-950 text-slate-200 p-2 rounded block whitespace-pre-wrap">
                    {"const pref = customerSdk.getPreferences().find(p => p.id === custId);"}<br />
                    {"if (pref.whatsAppEnabled) WhatsAppService.sendDispatchOtp(otp);"}
                  </code>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- CREATION DIALOG MODAL --- */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-scaleUp">
            <div className="bg-emerald-800 text-white px-5 py-4 flex justify-between items-center">
              <h3 className="font-black text-sm">Register Enterprise Identity</h3>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-white/80 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateIdentity} className="p-5 space-y-4 text-xs">
              {formError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 p-2.5 rounded-xl font-medium">
                  {formError}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">Mobile Number (Primary Identity Key) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 9876543210"
                  value={formMobile}
                  onChange={(e) => setFormMobile(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">Profile Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vikram Malhotra"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">Recovery Email Address (Optional)</label>
                <input
                  type="email"
                  placeholder="e.g. vikram@malhotra.com"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-400 font-bold block">Default Role</label>
                  <select
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold focus:outline-none"
                  >
                    <option value="Customer">Customer</option>
                    <option value="Business User">Business User</option>
                    <option value="Employee">Employee</option>
                    <option value="Administrator">Administrator</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-bold block">Loyalty Tier</label>
                  <select
                    value={formTier}
                    onChange={(e) => setFormTier(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold focus:outline-none"
                  >
                    <option value="Bronze">Bronze (Standard)</option>
                    <option value="Silver">Silver</option>
                    <option value="Gold">Gold</option>
                    <option value="Platinum">Platinum</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-750 hover:bg-emerald-800 text-white font-bold py-2.5 rounded-xl transition-all shadow-sm"
              >
                Create Account Identity
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- ADD ADDRESS MODAL --- */}
      {isAddressModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-scaleUp">
            <div className="bg-emerald-800 text-white px-5 py-4 flex justify-between items-center">
              <h3 className="font-black text-sm">Add Address Entity</h3>
              <button onClick={() => setIsAddressModalOpen(false)} className="text-white/80 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddAddress} className="p-5 space-y-4 text-xs">
              {formError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 p-2.5 rounded-xl font-medium">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-400 font-bold block">Address Class Type</label>
                  <select
                    value={formAddrType}
                    onChange={(e) => setFormAddrType(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold focus:outline-none"
                  >
                    <option value="Home">Home</option>
                    <option value="Office">Office</option>
                    <option value="Billing">Billing</option>
                    <option value="Shipping">Shipping</option>
                    <option value="Warehouse">Warehouse</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-bold block">Indian Postal Pincode *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 400001"
                    value={formAddrPincode}
                    onChange={(e) => setFormAddrPincode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">Street Address Line 1 *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Flat 12B, Windward Apartments"
                  value={formAddrLine1}
                  onChange={(e) => setFormAddrLine1(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">Street Address Line 2</label>
                <input
                  type="text"
                  placeholder="e.g. Bandra West, Near Gymkhana"
                  value={formAddrLine2}
                  onChange={(e) => setFormAddrLine2(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-400 font-bold block">City *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mumbai"
                    value={formAddrCity}
                    onChange={(e) => setFormAddrCity(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-bold block">State *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Maharashtra"
                    value={formAddrState}
                    onChange={(e) => setFormAddrState(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="formAddrDefault"
                  checked={formAddrDefault}
                  onChange={(e) => setFormAddrDefault(e.target.checked)}
                  className="h-4 w-4 text-emerald-600 focus:ring-emerald-550 border-slate-300 rounded"
                />
                <label htmlFor="formAddrDefault" className="font-bold text-slate-700">Set as Default Primary Address</label>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-750 hover:bg-emerald-800 text-white font-bold py-2.5 rounded-xl transition-all"
              >
                Append Address Record
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- BUSINESS REGISTRATION MODAL --- */}
      {isBusinessModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-scaleUp">
            <div className="bg-amber-700 text-white px-5 py-4 flex justify-between items-center">
              <h3 className="font-black text-sm">Register B2B Wholesale Business Account</h3>
              <button onClick={() => setIsBusinessModalOpen(false)} className="text-white/80 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleRegisterBusiness} className="p-5 space-y-4 text-xs">
              {formError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 p-2.5 rounded-xl font-medium">
                  {formError}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">Registered Company Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Malhotra Kirana Mart"
                  value={formBizName}
                  onChange={(e) => setFormBizName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-400 font-bold block">Business Classification</label>
                  <select
                    value={formBizType}
                    onChange={(e) => setFormBizType(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold focus:outline-none"
                  >
                    <option value="Retailer">Retailer</option>
                    <option value="Wholesaler">Wholesaler</option>
                    <option value="Distributor">Distributor</option>
                    <option value="Super Distributor">Super Distributor</option>
                    <option value="Manufacturer">Manufacturer</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-bold block">Assigned Credit Limit (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formCreditLimit}
                    onChange={(e) => setFormCreditLimit(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-400 font-bold block">Indian GSTIN Number (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. 27AAAAA1111A1Z1"
                    value={formGstin}
                    onChange={(e) => setFormGstin(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-bold block">Permanent Account Number PAN</label>
                  <input
                    type="text"
                    placeholder="e.g. ABCDE1234F"
                    value={formPan}
                    onChange={(e) => setFormPan(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">Standard Trade Net Credit Terms</label>
                <select
                  value={formCreditTerm}
                  onChange={(e) => setFormCreditTerm(parseInt(e.target.value, 10) || 30)}
                  className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold focus:outline-none font-mono"
                >
                  <option value={15}>15 Net Days (Standard)</option>
                  <option value={30}>30 Net Days</option>
                  <option value={45}>45 Net Days (Distributors)</option>
                  <option value={60}>60 Net Days (Enterprise Partners)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-amber-750 hover:bg-amber-800 text-white font-bold py-2.5 rounded-xl transition-all"
              >
                Establish B2B Company Link
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
