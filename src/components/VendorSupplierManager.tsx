/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Briefcase,
  Building,
  CheckCircle,
  AlertTriangle,
  FileText,
  Users,
  ShieldAlert,
  Sliders,
  DollarSign,
  TrendingUp,
  MapPin,
  Clock,
  Star,
  Plus,
  Send,
  Lock,
  Search,
  PlusCircle,
  ArrowRight,
  ArrowLeft,
  Settings,
  CreditCard,
  Percent,
  Activity,
  FileCheck,
  RotateCw,
  Award,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Info,
  Calendar,
  X,
  FileCode,
  Map,
} from "lucide-react";

import { platformSdk } from "../application/platformSdk";

import {
  vendorEcosystemSdk,
  POSTGRESQL_VENDOR_SCHEMA_DDL,
  VENDOR_ER_DIAGRAM_MERMAID,
  VENDOR_REST_API_CONTRACTS,
  VENDOR_RBAC_PERMISSIONS,
  VENDOR_VALIDATION,
} from "../application/vendorSdk";

import {
  SupportedBusinessType,
  DocumentType,
  VendorEntity,
  VendorBranchEntity,
  VendorContactEntity,
  VendorBankAccountEntity,
  DocumentVerificationEntity,
  VendorStatus,
} from "../domain/vendorTypes";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export default function VendorSupplierManager() {
  // View states
  const [activeSegment, setActiveSegment] = useState<"onboarding" | "dashboard" | "admin" | "specs">("dashboard");

  // Core SDK state syncing hook trigger
  const [sdkTick, setSdkTick] = useState<number>(0);
  const triggerSdkTick = () => setSdkTick(prev => prev + 1);

  // Get active entities
  const vendors = vendorEcosystemSdk.getVendors();
  const branches = vendorEcosystemSdk.getBranches();
  const contacts = vendorEcosystemSdk.getContacts();
  const bankAccounts = vendorEcosystemSdk.getBankAccounts();
  const taxProfiles = vendorEcosystemSdk.getTaxProfiles();
  const commissions = vendorEcosystemSdk.getCommissions();
  const settlements = vendorEcosystemSdk.getSettlements();
  const contracts = vendorEcosystemSdk.getContracts();
  const performances = vendorEcosystemSdk.getPerformance();
  const ratings = vendorEcosystemSdk.getRatings();
  const serviceAreas = vendorEcosystemSdk.getServiceAreas();
  const auditLogs = vendorEcosystemSdk.getAuditLogs();
  const publishedEvents = vendorEcosystemSdk.getPublishedEvents();
  const documents = vendorEcosystemSdk.getDocuments();

  // Active simulated login for the Vendor Dashboard
  const approvedVendors = vendors.filter(v => v.status === "Approved");
  const [selectedDashboardVendorId, setSelectedDashboardVendorId] = useState<string>(
    approvedVendors[0]?.id || vendors[0]?.id || ""
  );

  const activeVendor = vendors.find(v => v.id === selectedDashboardVendorId) || vendors[0];

  // --------------------------------------------------------------------------
  // WIZARD REGISTRATION FORM STATE (8-STEPS)
  // --------------------------------------------------------------------------
  const [wizardStep, setWizardStep] = useState<number>(1);
  const [wizardStatus, setWizardStatus] = useState<{ status: "idle" | "success" | "error"; msg?: string }>({ status: "idle" });

  // Mobile Auth screen
  const [mobileAuthNum, setMobileAuthNum] = useState<string>("");
  const [mobileAuthPin, setMobileAuthPin] = useState<string>("");
  const [isAuthVerified, setIsAuthVerified] = useState<boolean>(false);

  // Wizard Data Fields
  const [bizName, setBizName] = useState<string>("");
  const [ownerName, setOwnerName] = useState<string>("");
  const [bizEmail, setBizEmail] = useState<string>("");
  const [bizMobile, setBizMobile] = useState<string>("");
  const [bizType, setBizType] = useState<SupportedBusinessType>("Manufacturer");
  const [gstin, setGstin] = useState<string>("");
  const [pan, setPan] = useState<string>("");
  const [msmeNo, setMsmeNo] = useState<string>("");
  const [tradeNo, setTradeNo] = useState<string>("");
  const [addressLine, setAddressLine] = useState<string>("");
  const [bankName, setBankName] = useState<string>("");
  const [bankAccount, setBankAccount] = useState<string>("");
  const [ifsc, setIfsc] = useState<string>("");
  const [upi, setUpi] = useState<string>("");
  const [payoutType, setPayoutType] = useState<"NEFT" | "RTGS" | "UPI" | "IMPS">("NEFT");

  // Multi-select lists
  const [selectedProductCategories, setSelectedProductCategories] = useState<string[]>(["Grains", "Groceries"]);
  const [selectedBizCategories, setSelectedBizCategories] = useState<string[]>(["Agro-Processing"]);
  const [selectedServicesOffered, setSelectedServicesOffered] = useState<string[]>(["Bulk Packing"]);

  // Service Areas
  const [servStates, setServStates] = useState<string[]>(["Maharashtra"]);
  const [servCities, setServCities] = useState<string[]>(["Mumbai", "Pune"]);
  const [servPincodes, setServPincodes] = useState<string[]>(["400001", "411001"]);

  // Documents
  const [uploadedDocs, setUploadedDocs] = useState<Array<{ type: DocumentType; number: string; url: string; fileName: string }>>([
    { type: "GST", number: "27ABCDE1234F1Z9", url: "https://documents.lajostore.io/uploads/gst_proof.pdf", fileName: "gst_proof.pdf" },
    { type: "PAN", number: "ABCDE1234F", url: "https://documents.lajostore.io/uploads/pan_proof.pdf", fileName: "pan_proof.pdf" }
  ]);

  // Form input additions helpers
  const [tempState, setTempState] = useState("");
  const [tempCity, setTempCity] = useState("");
  const [tempPincode, setTempPincode] = useState("");
  const [tempDocType, setTempDocType] = useState<DocumentType>("Trade License");
  const [tempDocNumber, setTempDocNumber] = useState("");

  const handleAddState = () => { if (tempState) { setServStates([...servStates, tempState]); setTempState(""); } };
  const handleAddCity = () => { if (tempCity) { setServCities([...servCities, tempCity]); setTempCity(""); } };
  const handleAddPincode = () => { if (tempPincode) { setServPincodes([...servPincodes, tempPincode]); setTempPincode(""); } };
  const handleAddDoc = () => {
    if (tempDocNumber) {
      setUploadedDocs([...uploadedDocs, {
        type: tempDocType,
        number: tempDocNumber,
        url: `https://documents.lajostore.io/uploads/${tempDocType.toLowerCase().replace(" ", "_")}_doc.pdf`,
        fileName: `${tempDocType.toLowerCase().replace(" ", "_")}_doc.pdf`
      }]);
      setTempDocNumber("");
    }
  };

  const handleMobileAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mobileAuthNum.length >= 10 && mobileAuthPin.length === 4) {
      setBizMobile(mobileAuthNum);
      setIsAuthVerified(true);
      setWizardStep(1);
    } else {
      alert("Please enter a valid 10-digit mobile number and a 4-digit PIN.");
    }
  };

  const handleWizardSubmit = () => {
    const response = vendorEcosystemSdk.registerVendorWizard({
      businessName: bizName || "Simulated Enterprise Ltd",
      ownerName: ownerName || "John Doe",
      mobile: bizMobile || "9999999999",
      email: bizEmail || "billing@simulatedbiz.in",
      businessType: bizType,
      gstin: gstin,
      pan: pan,
      msmeRegistrationNo: msmeNo,
      tradeLicenseNo: tradeNo,
      businessAddress: addressLine || "Corporate Park Sector 11",
      bankName: bankName || "ICICI Bank Ltd",
      accountNumber: bankAccount || "55210928129",
      ifscCode: ifsc || "ICIC0000104",
      upiId: upi || "simulated@icici",
      paymentType: payoutType,
      productCategories: selectedProductCategories,
      businessCategories: selectedBizCategories,
      servicesOffered: selectedServicesOffered,
      states: servStates,
      cities: servCities,
      pincodes: servPincodes,
      documents: uploadedDocs
    });

    if (response.success) {
      setWizardStatus({ status: "success", msg: "Onboarding Wizard Submitted Successfully! Pending Admin verification." });
      triggerSdkTick();
      // Auto select the new vendor for dashboard
      if (response.vendorId) {
        setSelectedDashboardVendorId(response.vendorId);
      }
      setTimeout(() => {
        setWizardStep(1);
        setIsAuthVerified(false);
        setMobileAuthNum("");
        setMobileAuthPin("");
        // Reset inputs
        setBizName("");
        setOwnerName("");
        setBizEmail("");
        setGstin("");
        setPan("");
        setMsmeNo("");
        setTradeNo("");
        setAddressLine("");
        setBankName("");
        setBankAccount("");
        setIfsc("");
        setUpi("");
        setWizardStatus({ status: "idle" });
        setActiveSegment("dashboard");
      }, 3000);
    } else {
      setWizardStatus({ status: "error", msg: response.error || "An unexpected error occurred." });
    }
  };

  // --------------------------------------------------------------------------
  // QUICK DRAWERS / MODALS FOR VENDOR DASHBOARD
  // --------------------------------------------------------------------------
  const [showBranchModal, setShowBranchModal] = useState<boolean>(false);
  const [branchName, setBranchName] = useState("");
  const [brAddress, setBrAddress] = useState("");
  const [brCity, setBrCity] = useState("");
  const [brState, setBrState] = useState("");
  const [brPincode, setBrPincode] = useState("");
  const [brManagerName, setBrManagerName] = useState("");
  const [brManagerPhone, setBrManagerPhone] = useState("");

  const handleAddBranchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeVendor && branchName && brAddress && brCity && brState && brPincode) {
      vendorEcosystemSdk.addBranch({
        vendorId: activeVendor.id,
        branchName,
        addressLine1: brAddress,
        city: brCity,
        state: brState,
        district: brCity,
        pincode: brPincode,
        managerName: brManagerName || activeVendor.ownerName,
        managerPhone: brManagerPhone || activeVendor.mobile,
        businessHours: "Mon-Sat: 09:00 - 18:00"
      });
      setShowBranchModal(false);
      setBranchName("");
      setBrAddress("");
      setBrCity("");
      setBrState("");
      setBrPincode("");
      setBrManagerName("");
      setBrManagerPhone("");
      triggerSdkTick();
    }
  };

  const [showContactModal, setShowContactModal] = useState<boolean>(false);
  const [contName, setContName] = useState("");
  const [contRole, setContRole] = useState<"Sales" | "Accounts" | "Support" | "Warehouse" | "Purchase">("Sales");
  const [contPhone, setContPhone] = useState("");
  const [contEmail, setContEmail] = useState("");

  const handleAddContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeVendor && contName && contPhone && contEmail) {
      vendorEcosystemSdk.addContact({
        vendorId: activeVendor.id,
        name: contName,
        role: contRole,
        phone: contPhone,
        email: contEmail
      });
      setShowContactModal(false);
      setContName("");
      setContPhone("");
      setContEmail("");
      triggerSdkTick();
    }
  };

  const [showRatingModal, setShowRatingModal] = useState<boolean>(false);
  const [ratingScore, setRatingScore] = useState<number>(5);
  const [ratingReviewer, setRatingReviewer] = useState("");
  const [ratingText, setRatingText] = useState("");
  const [ratingType, setRatingType] = useState<"Customer" | "Business" | "Internal">("Customer");

  const handleAddRatingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeVendor && ratingReviewer && ratingText) {
      vendorEcosystemSdk.addRating(
        activeVendor.id,
        ratingScore,
        ratingReviewer,
        ratingText,
        ratingType
      );
      setShowRatingModal(false);
      setRatingReviewer("");
      setRatingText("");
      triggerSdkTick();
    }
  };

  // --------------------------------------------------------------------------
  // ADMIN BOARD HANDLERS
  // --------------------------------------------------------------------------
  const [adminVerifierName, setAdminVerifierName] = useState<string>("System Chief Auditor");
  const [adminReasonCode, setAdminReasonCode] = useState<string>("");

  const handleVerifyDoc = (docId: string, status: "Verified" | "Rejected") => {
    vendorEcosystemSdk.verifyDocument(docId, status, adminVerifierName, `Verified manual pass via Admin Dashboard.`);
    triggerSdkTick();
  };

  const handleVendorStatusUpdate = (vId: string, status: VendorStatus) => {
    vendorEcosystemSdk.changeVendorStatus(vId, status, adminVerifierName, adminReasonCode || undefined);
    setAdminReasonCode("");
    triggerSdkTick();
  };

  // Recharts fake distribution data for Category breakdown
  const categoryChartData = [
    { name: "Bulk Staple Grains", value: 45 },
    { name: "Organic Pulses", value: 30 },
    { name: "Imported FMCG", value: 15 },
    { name: "Services", value: 10 }
  ];
  const COLORS = ["#4f46e5", "#0ea5e9", "#f59e0b", "#10b981"];

  // Monthly revenue trends
  const revenueHistory = [
    { month: "Jan", Revenue: 240000, SLA: 98 },
    { month: "Feb", Revenue: 310000, SLA: 97 },
    { month: "Mar", Revenue: 450000, SLA: 99 },
    { month: "Apr", Revenue: 580000, SLA: 96 },
    { month: "May", Revenue: 820000, SLA: 98 },
    { month: "Jun", Revenue: 1100000, SLA: 99 },
    { month: "Jul", Revenue: 1850000, SLA: 98.5 }
  ];

  return (
    <div className="bg-slate-50 min-h-screen text-slate-800" id="lajo-vendor-root">
      {/* HEADER BANNER */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-100 text-emerald-600">
              <Building className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold text-slate-900 tracking-tight">LAJO STORE OS</h1>
                <span className="text-[10px] bg-slate-900 text-emerald-400 font-mono px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">
                  Phase 19
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">Enterprise Vendor & Supplier Ecosystem Module</p>
            </div>
          </div>

          {/* MODULE SEGMENTS */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setActiveSegment("dashboard")}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
                activeSegment === "dashboard"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              Vendor Dashboard
            </button>
            <button
              onClick={() => setActiveSegment("onboarding")}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
                activeSegment === "onboarding"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Register (8-Step Wizard)
            </button>
            <button
              onClick={() => setActiveSegment("admin")}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all relative ${
                activeSegment === "admin"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              Admin Console
              {vendors.filter(v => v.status === "Pending Approval").length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                  {vendors.filter(v => v.status === "Pending Approval").length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveSegment("specs")}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
                activeSegment === "specs"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              <FileCode className="h-3.5 w-3.5" />
              DDL & Architecture
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {!platformSdk.isFeatureEnabled("enable_multi_vendor_marketplace") ? (
          <div className="max-w-xl mx-auto my-12 bg-white rounded-3xl border border-slate-200/80 shadow-xl p-8 text-center space-y-6 animate-fadeIn" id="multi-vendor-lock-gate">
            <div className="mx-auto w-16 h-16 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-center text-amber-600">
              <Lock className="h-8 w-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">Single Vendor Mode Active</h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Lajo Store OS is currently locked in **Single Vendor Mode**. This forces a clean, unified single-seller store environment. To register multiple merchant suppliers, configure individual commission rates, and execute partner ledger settlements, you must activate the Multi-Vendor gate.
              </p>
            </div>
            
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-left space-y-2 text-[11px] text-slate-600 font-medium">
              <span className="font-bold text-slate-700 block uppercase tracking-wider text-[9px]">Features locked under Single Vendor:</span>
              <ul className="list-disc pl-4 space-y-1">
                <li>Dynamic Partner Commissions (100% Platform Revenue Allocation)</li>
                <li>Settlement-Based Expense Recognition (Separate Accounting Ledgers)</li>
                <li>8-Step Self-Service Onboarding Wizard for external Suppliers</li>
                <li>Courier Delivery Handling Surcharges per Merchant</li>
              </ul>
            </div>

            <div className="pt-2">
              <button
                type="button"
                id="toggle-multi-vendor-shortcut"
                onClick={() => {
                  platformSdk.toggleFeatureFlag("enable_multi_vendor_marketplace");
                  alert("Marketplace Mode Activated: Multi-Vendor features are now fully enabled!");
                  triggerSdkTick();
                }}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold transition shadow-sm cursor-pointer"
              >
                Activate Multi-Vendor Marketplace Mode
              </button>
            </div>
          </div>
        ) : (
          <>
        {/* ====================================================================
            SEGMENT: ONBOARDING WIZARD (8 STEPS)
            ==================================================================== */}
        {activeSegment === "onboarding" && (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md p-6 max-w-4xl mx-auto">
            {/* STEP PROGRESS INDICATOR BAR */}
            <div className="border-b border-slate-100 pb-5 mb-6">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">Onboarding Flow Wizard</span>
                  <h2 className="text-lg font-bold text-slate-900">Partner Registration Wizard</h2>
                </div>
                <span className="text-xs font-mono font-bold bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full">
                  Step {isAuthVerified ? wizardStep : "Login"} of 8
                </span>
              </div>

              {isAuthVerified && (
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <div
                      key={s}
                      className={`flex-1 h-full border-r border-white last:border-r-0 transition-all ${
                        s <= wizardStep ? "bg-indigo-600" : "bg-slate-200"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* ERROR / SUCCESS NOTIFICATIONS */}
            {wizardStatus.status === "success" && (
              <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3 text-emerald-900 text-xs font-semibold">
                <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
                <span>{wizardStatus.msg}</span>
              </div>
            )}
            {wizardStatus.status === "error" && (
              <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 text-rose-900 text-xs font-semibold">
                <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0" />
                <span>{wizardStatus.msg}</span>
              </div>
            )}

            {/* PRE-STEP: MOBILE VERIFICATION / PIN AUTH */}
            {!isAuthVerified ? (
              <div className="max-w-md mx-auto py-8">
                <div className="text-center mb-6">
                  <div className="inline-flex p-3 bg-indigo-50 rounded-full text-indigo-600 mb-3 border border-indigo-100">
                    <Lock className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900">Secure Merchant Authentication</h3>
                  <p className="text-xs text-slate-500 mt-1">Enter your mobile number to sign-in or start registration.</p>
                </div>

                <form onSubmit={handleMobileAuthSubmit} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-600 block mb-1.5">Registered Mobile Number</label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 9876543210"
                      value={mobileAuthNum}
                      onChange={(e) => setMobileAuthNum(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-indigo-500 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-600 block mb-1.5">Secure 4-Digit Security PIN</label>
                    <input
                      type="password"
                      maxLength={4}
                      required
                      placeholder="••••"
                      value={mobileAuthPin}
                      onChange={(e) => setMobileAuthPin(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-indigo-500 font-semibold tracking-widest text-center"
                    />
                    <span className="text-[10px] text-slate-400 mt-1 block">First time? Enter any 4 digit passcode to create account.</span>
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-2 shadow-sm"
                  >
                    Authenticate with OTP/PIN
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              </div>
            ) : (
              <div>
                {/* STEP 1: BASIC DETAILS */}
                {wizardStep === 1 && (
                  <div className="space-y-4 animate-fade-in">
                    <div className="border-l-4 border-indigo-500 pl-3">
                      <h3 className="text-sm font-bold text-slate-900">Step 1: Contact & Ownership Profile</h3>
                      <p className="text-xs text-slate-500">Provide legal business name and primary contact coordinates.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1.5">Legal Business Name *</label>
                        <input
                          type="text"
                          placeholder="e.g. Lajo Agriculture Millers"
                          value={bizName}
                          onChange={(e) => setBizName(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-indigo-500 font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1.5">Full Name of Owner / Director *</label>
                        <input
                          type="text"
                          placeholder="e.g. Devanand Joshi"
                          value={ownerName}
                          onChange={(e) => setOwnerName(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-indigo-500 font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1.5">Primary Business Email *</label>
                        <input
                          type="email"
                          placeholder="e.g. office@lajomillers.in"
                          value={bizEmail}
                          onChange={(e) => setBizEmail(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-indigo-500 font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1.5">Mobile Number (Verified)</label>
                        <input
                          type="text"
                          disabled
                          value={bizMobile}
                          className="w-full bg-slate-100 border border-slate-200 text-slate-500 rounded-xl px-4 py-2.5 text-xs font-mono font-semibold"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 2: BUSINESS TYPES */}
                {wizardStep === 2 && (
                  <div className="space-y-4">
                    <div className="border-l-4 border-indigo-500 pl-3">
                      <h3 className="text-sm font-bold text-slate-900">Step 2: Business Role Selection</h3>
                      <p className="text-xs text-slate-500">Pick your core commercial identity inside the marketplace.</p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {[
                        "Manufacturer", "Brand Owner", "Importer", "Exporter",
                        "Super Distributor", "Distributor", "Wholesaler",
                        "Retail Supplier", "Marketplace Seller", "Dropship Supplier",
                        "Service Provider", "Franchise"
                      ].map((type) => (
                        <button
                          key={type}
                          onClick={() => setBizType(type as SupportedBusinessType)}
                          className={`p-4 rounded-xl border text-left transition-all relative ${
                            bizType === type
                              ? "border-indigo-600 bg-indigo-50/50 text-indigo-900 shadow-xs"
                              : "border-slate-200 hover:bg-slate-50 text-slate-600"
                          }`}
                        >
                          <div className="font-bold text-xs">{type}</div>
                          <span className="text-[10px] text-slate-400 block mt-1">Lajo Partner</span>
                          {bizType === type && (
                            <span className="absolute top-2 right-2 flex h-2 w-2 rounded-full bg-indigo-600" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* STEP 3: BUSINESS INFORMATION */}
                {wizardStep === 3 && (
                  <div className="space-y-4">
                    <div className="border-l-4 border-indigo-500 pl-3">
                      <h3 className="text-sm font-bold text-slate-900">Step 3: Trade & Tax Profiles</h3>
                      <p className="text-xs text-slate-500">Legal details are automatically cross-checked against tax registries.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1.5">GSTIN Number (15 Characters) *</label>
                        <input
                          type="text"
                          placeholder="e.g. 27ABCDE1234F1Z9"
                          maxLength={15}
                          value={gstin}
                          onChange={(e) => setGstin(e.target.value.toUpperCase())}
                          className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-indigo-500 font-mono font-bold"
                        />
                        {gstin && !VENDOR_VALIDATION.isValidGSTIN(gstin) && (
                          <span className="text-[10px] text-red-500 mt-1 block">Format mismatch</span>
                        )}
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1.5">Business PAN Number (10 Characters) *</label>
                        <input
                          type="text"
                          placeholder="e.g. ABCDE1234F"
                          maxLength={10}
                          value={pan}
                          onChange={(e) => setPan(e.target.value.toUpperCase())}
                          className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-indigo-500 font-mono font-bold"
                        />
                        {pan && !VENDOR_VALIDATION.isValidPAN(pan) && (
                          <span className="text-[10px] text-red-500 mt-1 block">Format mismatch</span>
                        )}
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1.5">MSME Registration Number (Udyam)</label>
                        <input
                          type="text"
                          placeholder="e.g. UDYAM-MH-12-00123"
                          value={msmeNo}
                          onChange={(e) => setMsmeNo(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-indigo-500 font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1.5">Trade License Code</label>
                        <input
                          type="text"
                          placeholder="e.g. TL-2026-BOM-091"
                          value={tradeNo}
                          onChange={(e) => setTradeNo(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-indigo-500 font-semibold"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="text-xs font-bold text-slate-600 block mb-1.5">HQ / Business Registered Office Address *</label>
                        <textarea
                          placeholder="Enter complete office address..."
                          value={addressLine}
                          rows={2}
                          onChange={(e) => setAddressLine(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-indigo-500 font-semibold"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 4: BANK DETAILS */}
                {wizardStep === 4 && (
                  <div className="space-y-4">
                    <div className="border-l-4 border-indigo-500 pl-3">
                      <h3 className="text-sm font-bold text-slate-900">Step 4: Financial & Settlement Node</h3>
                      <p className="text-xs text-slate-500">Provide bank details for weekly payments & billing clearance.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1.5">Bank Name *</label>
                        <input
                          type="text"
                          placeholder="e.g. State Bank of India"
                          value={bankName}
                          onChange={(e) => setBankName(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-indigo-500 font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1.5">Account Number *</label>
                        <input
                          type="text"
                          placeholder="e.g. 1002819283921"
                          value={bankAccount}
                          onChange={(e) => setBankAccount(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-indigo-500 font-semibold font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1.5">IFSC Code (11 Characters) *</label>
                        <input
                          type="text"
                          placeholder="e.g. SBIN0001043"
                          maxLength={11}
                          value={ifsc}
                          onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                          className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-indigo-500 font-mono font-bold"
                        />
                        {ifsc && !VENDOR_VALIDATION.isValidIFSC(ifsc) && (
                          <span className="text-[10px] text-red-500 mt-1 block">Invalid IFSC format</span>
                        )}
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1.5">VPA UPI Handle</label>
                        <input
                          type="text"
                          placeholder="e.g. owner@sbi"
                          value={upi}
                          onChange={(e) => setUpi(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-indigo-500 font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1.5">Payout Channel Preference</label>
                        <select
                          value={payoutType}
                          onChange={(e) => setPayoutType(e.target.value as any)}
                          className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-indigo-500 font-bold text-indigo-700"
                        >
                          <option value="NEFT">NEFT (Standard)</option>
                          <option value="RTGS">RTGS (Large Value)</option>
                          <option value="UPI">UPI Instant</option>
                          <option value="IMPS">IMPS Instant</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 5: CATEGORIES */}
                {wizardStep === 5 && (
                  <div className="space-y-4">
                    <div className="border-l-4 border-indigo-500 pl-3">
                      <h3 className="text-sm font-bold text-slate-900">Step 5: Operational Categories</h3>
                      <p className="text-xs text-slate-500">Classify product inventory lines and logistics capabilities.</p>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <span className="text-xs font-bold text-slate-700 block mb-2">Product Lines Handled</span>
                        <div className="flex flex-wrap gap-2">
                          {["Grains", "Organic Pulses", "Flours", "Packaged Spices", "Oils & Ghee", "Cold Dairy", "Dry Fruits"].map((cat) => (
                            <button
                              key={cat}
                              onClick={() => {
                                if (selectedProductCategories.includes(cat)) {
                                  setSelectedProductCategories(selectedProductCategories.filter(x => x !== cat));
                                } else {
                                  setSelectedProductCategories([...selectedProductCategories, cat]);
                                }
                              }}
                              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                                selectedProductCategories.includes(cat)
                                  ? "bg-indigo-600 text-white border-indigo-600"
                                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                              }`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="text-xs font-bold text-slate-700 block mb-2">Business Sectors</span>
                        <div className="flex flex-wrap gap-2">
                          {["Agro-Processing", "Staple Groceries", "SaaS Delivery Nodes", "Cold Chain Services", "Export Logistics", "B2B Bulk Trade"].map((cat) => (
                            <button
                              key={cat}
                              onClick={() => {
                                if (selectedBizCategories.includes(cat)) {
                                  setSelectedBizCategories(selectedBizCategories.filter(x => x !== cat));
                                } else {
                                  setSelectedBizCategories([...selectedBizCategories, cat]);
                                }
                              }}
                              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                                selectedBizCategories.includes(cat)
                                  ? "bg-indigo-600 text-white border-indigo-600"
                                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                              }`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 6: SERVICE AREAS */}
                {wizardStep === 6 && (
                  <div className="space-y-4">
                    <div className="border-l-4 border-indigo-500 pl-3">
                      <h3 className="text-sm font-bold text-slate-900">Step 6: Service Zones</h3>
                      <p className="text-xs text-slate-500">Designate the geographical territories valid for logistics & supply.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* States */}
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/60">
                        <span className="text-xs font-bold text-slate-700 block mb-2">Territory States</span>
                        <div className="flex gap-1 mb-2">
                          <input
                            type="text"
                            placeholder="Add State..."
                            value={tempState}
                            onChange={(e) => setTempState(e.target.value)}
                            className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs w-full focus:outline-indigo-500 font-semibold"
                          />
                          <button onClick={handleAddState} className="p-1 bg-indigo-600 text-white rounded-lg"><Plus className="h-4 w-4" /></button>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {servStates.map(s => (
                            <span key={s} className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                              {s}
                              <button onClick={() => setServStates(servStates.filter(x => x !== s))}><X className="h-3 w-3" /></button>
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Cities */}
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/60">
                        <span className="text-xs font-bold text-slate-700 block mb-2">Territory Cities</span>
                        <div className="flex gap-1 mb-2">
                          <input
                            type="text"
                            placeholder="Add City..."
                            value={tempCity}
                            onChange={(e) => setTempCity(e.target.value)}
                            className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs w-full focus:outline-indigo-500 font-semibold"
                          />
                          <button onClick={handleAddCity} className="p-1 bg-indigo-600 text-white rounded-lg"><Plus className="h-4 w-4" /></button>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {servCities.map(c => (
                            <span key={c} className="bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                              {c}
                              <button onClick={() => setServCities(servCities.filter(x => x !== c))}><X className="h-3 w-3" /></button>
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Pincodes */}
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/60">
                        <span className="text-xs font-bold text-slate-700 block mb-2">Delivery Pincodes</span>
                        <div className="flex gap-1 mb-2">
                          <input
                            type="text"
                            placeholder="Add Pincode..."
                            value={tempPincode}
                            onChange={(e) => setTempPincode(e.target.value)}
                            className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs w-full focus:outline-indigo-500 font-semibold font-mono"
                          />
                          <button onClick={handleAddPincode} className="p-1 bg-indigo-600 text-white rounded-lg"><Plus className="h-4 w-4" /></button>
                        </div>
                        <div className="flex flex-wrap gap-1 font-mono">
                          {servPincodes.map(p => (
                            <span key={p} className="bg-amber-50 border border-amber-100 text-amber-700 text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                              {p}
                              <button onClick={() => setServPincodes(servPincodes.filter(x => x !== p))}><X className="h-3 w-3" /></button>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 7: DOCUMENTS */}
                {wizardStep === 7 && (
                  <div className="space-y-4">
                    <div className="border-l-4 border-indigo-500 pl-3">
                      <h3 className="text-sm font-bold text-slate-900">Step 7: Compliance Documentation</h3>
                      <p className="text-xs text-slate-500">Upload high-resolution scans of your registration files.</p>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/60 grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1">Select Document Type</label>
                        <select
                          value={tempDocType}
                          onChange={(e) => setTempDocType(e.target.value as any)}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-indigo-700 focus:outline-indigo-500"
                        >
                          <option value="GST">GST Certificate</option>
                          <option value="PAN">PAN Card</option>
                          <option value="Aadhaar">Aadhaar Card (Owner)</option>
                          <option value="Trade License">Trade License</option>
                          <option value="FSSAI">FSSAI License</option>
                          <option value="Drug License">Drug License</option>
                          <option value="MSME">MSME Udyam Certificate</option>
                          <option value="ISO">ISO Standard Certificate</option>
                          <option value="Other Custom">Other Custom Document</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1">Document Registry/Serial Number</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Enter serial number..."
                            value={tempDocNumber}
                            onChange={(e) => setTempDocNumber(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-indigo-500 font-mono font-bold"
                          />
                          <button
                            onClick={handleAddDoc}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-sm shrink-0"
                          >
                            Attach
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* ATTACHMENT LIST */}
                    <div className="space-y-2">
                      <span className="text-xs font-bold text-slate-700 block">Attached Documents Queue ({uploadedDocs.length})</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {uploadedDocs.map((doc, idx) => (
                          <div key={idx} className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-3 shadow-xs">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                                <FileText className="h-4 w-4" />
                              </div>
                              <div className="min-w-0">
                                <span className="font-bold text-slate-900 text-[11px] block truncate">{doc.type} Profile</span>
                                <span className="text-[10px] text-slate-400 font-mono block truncate">Num: {doc.number}</span>
                              </div>
                            </div>
                            <button
                              onClick={() => setUploadedDocs(uploadedDocs.filter((_, i) => i !== idx))}
                              className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 8: REVIEW */}
                {wizardStep === 8 && (
                  <div className="space-y-4">
                    <div className="border-l-4 border-indigo-500 pl-3">
                      <h3 className="text-sm font-bold text-slate-900">Step 8: Final Review & Submission</h3>
                      <p className="text-xs text-slate-500">Confirm details before publishing to the Lajo verification pipeline.</p>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4 text-xs font-semibold">
                      <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 border-b border-slate-200 pb-3">
                        <div>
                          <span className="text-slate-400 text-[10px] block uppercase tracking-wider">Business Name</span>
                          <span className="text-slate-900 text-xs font-bold">{bizName || "N/A"}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 text-[10px] block uppercase tracking-wider">Business Role / Type</span>
                          <span className="text-slate-900 text-xs font-bold">{bizType}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 text-[10px] block uppercase tracking-wider">Owner Name</span>
                          <span className="text-slate-900 text-xs font-bold">{ownerName || "N/A"}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 text-[10px] block uppercase tracking-wider">Contact Email & Mobile</span>
                          <span className="text-slate-900 text-xs font-bold">{bizEmail} | {bizMobile}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 border-b border-slate-200 pb-3">
                        <div>
                          <span className="text-slate-400 text-[10px] block uppercase tracking-wider">GSTIN & PAN</span>
                          <span className="text-slate-900 text-xs font-mono font-bold">{gstin || "N/A"} | {pan || "N/A"}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 text-[10px] block uppercase tracking-wider">Bank Details</span>
                          <span className="text-slate-900 text-xs font-mono font-bold">{bankName} / {bankAccount}</span>
                        </div>
                      </div>

                      <div>
                        <span className="text-slate-400 text-[10px] block uppercase tracking-wider mb-1">Territory Service Coverage</span>
                        <div className="flex flex-wrap gap-1.5">
                          {servCities.map(c => <span key={c} className="bg-slate-200 text-slate-800 px-2 py-0.5 rounded-md text-[10px]">{c}</span>)}
                          {servPincodes.map(p => <span key={p} className="bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-md text-[10px] font-mono">{p}</span>)}
                        </div>
                      </div>

                      <div>
                        <span className="text-slate-400 text-[10px] block uppercase tracking-wider mb-1">Attached Documents ({uploadedDocs.length})</span>
                        <div className="flex flex-wrap gap-1.5">
                          {uploadedDocs.map((d, i) => <span key={i} className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md text-[10px] font-mono">{d.type} ({d.number})</span>)}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* NAVIGATION FOOTER */}
                <div className="flex items-center justify-between border-t border-slate-100 pt-5 mt-6">
                  <button
                    disabled={wizardStep === 1}
                    onClick={() => setWizardStep(prev => prev - 1)}
                    className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all disabled:opacity-40"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </button>

                  {wizardStep < 8 ? (
                    <button
                      onClick={() => setWizardStep(prev => prev + 1)}
                      className="flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                    >
                      Continue
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      onClick={handleWizardSubmit}
                      className="flex items-center gap-1.5 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                    >
                      Submit Registration Wizard
                      <Send className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ====================================================================
            SEGMENT: ENTERPRISE VENDOR WORKSPACE / DASHBOARD
            ==================================================================== */}
        {activeSegment === "dashboard" && (
          <div className="space-y-6">
            {/* PORTAL VENDOR TARGET SELECTOR */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Building className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-indigo-600 block uppercase tracking-wider">Active Workspace Target</span>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-extrabold text-slate-900">{activeVendor?.businessName || "No Vendor Account"}</h3>
                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${
                      activeVendor?.status === "Approved" ? "bg-emerald-100 text-emerald-800" :
                      activeVendor?.status === "Pending Approval" ? "bg-amber-100 text-amber-800" :
                      "bg-rose-100 text-rose-800"
                    }`}>
                      {activeVendor?.status || "Draft"}
                    </span>
                  </div>
                </div>
              </div>

              {/* SIMULATED MERCH LOGIN DROPDOWN */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 font-bold">Switch Simulation Account:</span>
                <select
                  value={selectedDashboardVendorId}
                  onChange={(e) => setSelectedDashboardVendorId(e.target.value)}
                  className="bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-indigo-500"
                >
                  {vendors.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.businessName} ({v.status})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {activeVendor ? (
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* SIDEBAR NAVIGATION ITEMS & QUICK ACTIONS */}
                <div className="lg:col-span-1 space-y-6">
                  {/* METRIC BOXES */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4 shadow-xs">
                    <span className="text-xs font-extrabold text-slate-800 block border-b border-slate-100 pb-2">Compliance Center</span>

                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-bold">GSTIN Registration</span>
                      <span className="text-xs font-mono font-bold text-slate-800">
                        {taxProfiles.find(p => p.vendorId === activeVendor.id)?.gstin || "PENDING"}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-bold">Settlement Preferential Node</span>
                      <span className="text-xs font-bold text-indigo-700 block">
                        {settlements.find(s => s.vendorId === activeVendor.id)?.settlementCycle || "Weekly"} Cycle
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        Reserve Retained: {settlements.find(s => s.vendorId === activeVendor.id)?.reservePercentage || 5}% for returns
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-bold font-sans">Active Commission Rate</span>
                      <div className="flex items-center gap-1 mt-1 text-emerald-700">
                        <Percent className="h-4 w-4 shrink-0" />
                        <span className="text-sm font-extrabold">
                          {commissions.find(c => c.vendorId === activeVendor.id)?.baseValue || 10}% Plate-Fee
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        Pricing Node: {commissions.find(c => c.vendorId === activeVendor.id)?.type || "Percentage"}
                      </span>
                    </div>
                  </div>

                  {/* QUICK ACTIONS BUTTONS PANEL */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5 shadow-xs">
                    <span className="text-xs font-extrabold text-slate-800 block border-b border-slate-100 pb-2">Quick Actions Workspace</span>
                    
                    <button
                      onClick={() => setShowBranchModal(true)}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all"
                    >
                      <Plus className="h-4 w-4 text-indigo-600" />
                      Map Brand Branch
                    </button>

                    <button
                      onClick={() => setShowContactModal(true)}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all"
                    >
                      <Plus className="h-4 w-4 text-emerald-600" />
                      Add Contact Directory
                    </button>

                    <button
                      onClick={() => setShowRatingModal(true)}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all"
                    >
                      <Star className="h-4 w-4 text-amber-500" />
                      Submit Partner Rating
                    </button>
                  </div>
                </div>

                {/* MAIN ANALYTICS AND PANELS */}
                <div className="lg:col-span-3 space-y-6">
                  {/* ANALYTICS SCORECARDS */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {/* Performance Rate */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Acceptance SLA</span>
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      </div>
                      <div className="text-xl font-extrabold text-slate-900 mt-2">
                        {performances.find(p => p.vendorId === activeVendor.id)?.acceptanceRate || 100}%
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1 font-semibold">Active Dispatch limit</div>
                    </div>

                    {/* Returns */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Return Index</span>
                        <AlertCircle className="h-4 w-4 text-indigo-500" />
                      </div>
                      <div className="text-xl font-extrabold text-slate-900 mt-2">
                        {performances.find(p => p.vendorId === activeVendor.id)?.returnRate || 0}%
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1 font-semibold">Customer returns rate</div>
                    </div>

                    {/* Dispatch hour */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Avg Dispatch</span>
                        <Clock className="h-4 w-4 text-violet-500" />
                      </div>
                      <div className="text-xl font-extrabold text-slate-900 mt-2">
                        {performances.find(p => p.vendorId === activeVendor.id)?.avgDispatchTimeHours || 12}h
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1 font-semibold">Warehouse response SLA</div>
                    </div>

                    {/* Score rating */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Partner Rating</span>
                        <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                      </div>
                      <div className="text-xl font-extrabold text-slate-900 mt-2 flex items-center gap-1">
                        {performances.find(p => p.vendorId === activeVendor.id)?.avgRating || 5.0}
                        <span className="text-xs text-slate-400">/5</span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1 font-semibold">
                        ({ratings.filter(r => r.vendorId === activeVendor.id).length} Manual Audits)
                      </div>
                    </div>
                  </div>

                  {/* SALES AND SLA TRENDS GRAPH */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                    <span className="text-xs font-extrabold text-slate-800 block mb-4 uppercase tracking-wider">Simulated Performance Hub (Historical Timeline)</span>
                    <div className="h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={revenueHistory}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} tickLine={false} />
                          <YAxis yAxisId="left" stroke="#4f46e5" fontSize={10} tickLine={false} />
                          <YAxis yAxisId="right" orientation="right" stroke="#10b981" fontSize={10} tickLine={false} />
                          <Tooltip />
                          <Line yAxisId="left" type="monotone" dataKey="Revenue" stroke="#4f46e5" strokeWidth={2.5} activeDot={{ r: 8 }} />
                          <Line yAxisId="right" type="monotone" dataKey="SLA" stroke="#10b981" strokeWidth={2.5} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex items-center gap-6 mt-4 justify-center text-[10px] font-bold">
                      <div className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-indigo-600 block" /> Revenue cleared (INR)</div>
                      <div className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500 block" /> Response SLA Completion Rate (%)</div>
                    </div>
                  </div>

                  {/* BRANCHES, CONTACTS, AND DOCUMENTS SUB-PANELS */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Active branch mappings */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Branch Directory ({branches.filter(b => b.vendorId === activeVendor.id).length})</span>
                        <MapPin className="h-4 w-4 text-indigo-500" />
                      </div>
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {branches.filter(b => b.vendorId === activeVendor.id).map(b => (
                          <div key={b.id} className="bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-xs">
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-bold text-slate-900">{b.branchName}</span>
                              <span className="text-[9px] bg-slate-900 text-slate-200 font-mono px-2 py-0.5 rounded">
                                {b.warehouseCode || "MAPPED"}
                              </span>
                            </div>
                            <p className="text-slate-500 text-[10px]">{b.addressLine1}, {b.city}, {b.pincode}</p>
                            <span className="text-[9px] text-indigo-600 block mt-1 font-bold">Manager: {b.managerName} ({b.managerPhone})</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Contacts Registry */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Contacts Registry ({contacts.filter(c => c.vendorId === activeVendor.id).length})</span>
                        <Users className="h-4 w-4 text-emerald-500" />
                      </div>
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {contacts.filter(c => c.vendorId === activeVendor.id).map(c => (
                          <div key={c.id} className="bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-xs flex justify-between items-center">
                            <div>
                              <span className="font-bold text-slate-900 block">{c.name}</span>
                              <span className="text-slate-500 text-[10px] block">{c.email} | {c.phone}</span>
                            </div>
                            <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-100 font-bold px-2 py-1 rounded-lg">
                              {c.role}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* AUDIT LOGS FOR THE VENDOR */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                    <span className="text-xs font-extrabold text-slate-800 block mb-3 uppercase tracking-wider">Compliance Audit Logs</span>
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {auditLogs.filter(log => log.vendorId === activeVendor.id).map(log => (
                        <div key={log.id} className="bg-slate-50 border-l-2 border-indigo-500 p-2.5 rounded-r-xl text-[11px] flex justify-between items-start gap-3">
                          <div className="min-w-0">
                            <span className="font-bold text-indigo-900 block font-mono">{log.action}</span>
                            <p className="text-slate-600 mt-0.5">{log.details}</p>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-slate-400 block text-[9px]">{new Date(log.createdAt).toLocaleDateString()}</span>
                            <span className="text-[9px] text-slate-400 block font-bold">By: {log.performedBy}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500 font-bold text-xs shadow-xs">
                Please complete onboarding first to view simulated Vendor dashboards.
              </div>
            )}
          </div>
        )}

        {/* ====================================================================
            SEGMENT: PLATFORM CONTROL CENTER (ADMIN)
            ==================================================================== */}
        {activeSegment === "admin" && (
          <div className="space-y-6 animate-fade-in">
            {/* AUDITOR IDENTITY INJECTION */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[10px] text-rose-600 font-bold uppercase tracking-wider block">Admin Control Panel</span>
                  <h3 className="text-sm font-extrabold text-slate-900">Compliance & Registration Desk</h3>
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-500 font-bold block mb-1">Simulated Staff Assessor:</label>
                <input
                  type="text"
                  value={adminVerifierName}
                  onChange={(e) => setAdminVerifierName(e.target.value)}
                  className="bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-indigo-700 focus:outline-indigo-500"
                />
              </div>
            </div>

            {/* PENDING REGISTERED PARTNERS PASS & DOCUMENTS */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider block border-b border-slate-100 pb-2">Pending Vendor Sign-ups & Documents ({vendors.filter(v => v.status === "Pending Approval").length})</span>

              <div className="space-y-4">
                {vendors.filter(v => v.status === "Pending Approval").map((v) => {
                  const pDocs = documents.filter(d => d.vendorId === v.id && d.status === "Pending");
                  const vTax = taxProfiles.find(t => t.vendorId === v.id);

                  return (
                    <div key={v.id} className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50 space-y-3 hover:border-slate-300 transition-colors">
                      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-slate-950 text-sm">{v.businessName}</span>
                            <span className="text-[10px] bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 rounded font-bold">{v.businessType}</span>
                          </div>
                          <span className="text-xs text-slate-400 block mt-0.5 font-bold">Owner: {v.ownerName} | Email: {v.email} | Phone: {v.mobile}</span>
                        </div>

                        {/* STATUS TRANSITIONS ACTION BUTTONS */}
                        <div className="flex items-center gap-1.5 self-end">
                          <input
                            type="text"
                            placeholder="Rejection Reason..."
                            value={adminReasonCode}
                            onChange={(e) => setAdminReasonCode(e.target.value)}
                            className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs focus:outline-rose-500 font-semibold"
                          />
                          <button
                            onClick={() => handleVendorStatusUpdate(v.id, "Approved")}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs shadow-xs"
                          >
                            Approve Partner
                          </button>
                          <button
                            onClick={() => handleVendorStatusUpdate(v.id, "Rejected")}
                            className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs shadow-xs"
                          >
                            Reject
                          </button>
                          <button
                            onClick={() => handleVendorStatusUpdate(v.id, "Documents Required")}
                            className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-3 py-1.5 rounded-xl text-xs shadow-xs"
                          >
                            Ask Resubmit
                          </button>
                        </div>
                      </div>

                      {/* DOCUMENT VERIFICATION MATRIX FOR THIS VENDOR */}
                      {pDocs.length > 0 && (
                        <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
                          <span className="text-[10px] text-slate-500 block font-bold uppercase tracking-wider">Unverified Uploaded Documents ({pDocs.length})</span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {pDocs.map((doc) => (
                              <div key={doc.id} className="bg-slate-50 border border-slate-100 p-2.5 rounded-lg flex justify-between items-center text-xs">
                                <div>
                                  <span className="font-bold text-indigo-950 block">{doc.documentType} Doc</span>
                                  <span className="text-slate-400 text-[10px] font-mono block">Serial: {doc.documentNumber}</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    onClick={() => handleVerifyDoc(doc.id, "Verified")}
                                    className="p-1 bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border border-emerald-200 rounded-md font-bold text-[10px]"
                                  >
                                    Verify Valid
                                  </button>
                                  <button
                                    onClick={() => handleVerifyDoc(doc.id, "Rejected")}
                                    className="p-1 bg-rose-100 text-rose-800 hover:bg-rose-200 border border-rose-200 rounded-md font-bold text-[10px]"
                                  >
                                    Mark Invalid
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {vendors.filter(v => v.status === "Pending Approval").length === 0 && (
                  <div className="p-4 bg-slate-50 border border-slate-200 text-center text-slate-400 font-bold text-xs rounded-xl">
                    No pending registration submissions currently in queue.
                  </div>
                )}
              </div>
            </div>

            {/* MASTER DIRECTORY OF ALL PARTNERS */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider block border-b border-slate-100 pb-2">Complete Registered Partner Directory ({vendors.length})</span>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-semibold">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-100">
                      <th className="py-2.5">Business Name</th>
                      <th className="py-2.5">Type</th>
                      <th className="py-2.5">Owner Name</th>
                      <th className="py-2.5">Contact Node</th>
                      <th className="py-2.5">Status</th>
                      <th className="py-2.5 text-right">Action Nodes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vendors.map((v) => (
                      <tr key={v.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                        <td className="py-2.5 font-bold text-slate-900">{v.businessName}</td>
                        <td className="py-2.5">{v.businessType}</td>
                        <td className="py-2.5">{v.ownerName}</td>
                        <td className="py-2.5 font-mono">{v.mobile}</td>
                        <td className="py-2.5">
                          <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                            v.status === "Approved" ? "bg-emerald-100 text-emerald-800" :
                            v.status === "Pending Approval" ? "bg-amber-100 text-amber-800" :
                            v.status === "Suspended" ? "bg-red-100 text-red-800" :
                            "bg-slate-100 text-slate-600"
                          }`}>
                            {v.status}
                          </span>
                        </td>
                        <td className="py-2.5 text-right">
                          <div className="inline-flex gap-1">
                            {v.status !== "Suspended" && v.status === "Approved" && (
                              <button
                                onClick={() => handleVendorStatusUpdate(v.id, "Suspended")}
                                className="px-2 py-1 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded text-[10px] font-bold"
                              >
                                Suspend Account
                              </button>
                            )}
                            {v.status === "Suspended" && (
                              <button
                                onClick={() => handleVendorStatusUpdate(v.id, "Approved")}
                                className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border border-emerald-200 rounded text-[10px] font-bold"
                              >
                                Reactivate
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* EVENT OUTBOX SYSTEM EMITTED EVENTS */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider block border-b border-slate-100 pb-2">Platform Domain Outbox Event Queue</span>

              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {publishedEvents.map((evt, idx) => (
                  <div key={idx} className="bg-slate-50 border border-slate-200 p-3 rounded-xl flex items-center justify-between text-xs font-mono">
                    <div>
                      <span className="font-bold text-indigo-700 block">{evt.eventName}</span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">Event ID: {evt.eventId} | Tenant: {evt.tenantId}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block">{new Date(evt.occurredOn).toLocaleTimeString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            SEGMENT: DDL & SYSTEM ARCHITECTURE SPECS
            ==================================================================== */}
        {activeSegment === "specs" && (
          <div className="space-y-6 animate-fade-in">
            {/* SCHEMA SPEC */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                <FileCheck className="h-5 w-5 text-indigo-600" />
                <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">PostgreSQL Schema (UUID, Indexes, Soft Deletes, JSONB)</span>
              </div>
              <p className="text-xs text-slate-500">This fully normalized database schema establishes strict parent-child referential isolation, indexes, and optimistic version locking counters.</p>
              <pre className="text-[10px] bg-slate-900 text-slate-200 p-4 rounded-xl overflow-x-auto max-h-96 font-mono">
                {POSTGRESQL_VENDOR_SCHEMA_DDL}
              </pre>
            </div>

            {/* MERMAID ER DIAGRAM */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <Sliders className="h-5 w-5 text-emerald-600" />
                  <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Entity Relationship Diagram Code</span>
                </div>
                <p className="text-xs text-slate-500">Mermaid.js specification code describing cardinality relations.</p>
                <pre className="text-[10px] bg-slate-900 text-slate-200 p-4 rounded-xl overflow-x-auto font-mono max-h-72">
                  {VENDOR_ER_DIAGRAM_MERMAID}
                </pre>
              </div>

              {/* REST API CONTRACTS */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <FileText className="h-5 w-5 text-indigo-600" />
                  <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">REST v1 API Contracts</span>
                </div>
                <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                  {VENDOR_REST_API_CONTRACTS.map((api, idx) => (
                    <div key={idx} className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[11px]">
                      <div className="flex items-center justify-between font-bold mb-1">
                        <span className="text-indigo-700 font-mono">{api.endpoint}</span>
                        <span className="text-[9px] bg-slate-900 text-slate-100 px-1.5 py-0.5 rounded uppercase">V1</span>
                      </div>
                      <p className="text-slate-600 font-sans mb-1">{api.description}</p>
                      <code className="text-[9px] bg-slate-900 text-slate-300 p-1 rounded block font-mono">Body: {api.requestBody}</code>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
          </>
        )}
      </main>

      {/* BRANCH ADDITION MODAL DIALOG */}
      {showBranchModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 w-full max-w-md space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-sm font-extrabold text-slate-950">Map New Branch / Warehouse</h4>
              <button onClick={() => setShowBranchModal(false)}><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={handleAddBranchSubmit} className="space-y-3 text-xs">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Branch Name</label>
                <input type="text" required placeholder="e.g. Pune Milling Node" value={branchName} onChange={(e) => setBranchName(e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg p-2 font-semibold focus:outline-indigo-500" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Address Line</label>
                <input type="text" required placeholder="Street address..." value={brAddress} onChange={(e) => setBrAddress(e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg p-2 font-semibold focus:outline-indigo-500" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">City</label>
                  <input type="text" required placeholder="Pune" value={brCity} onChange={(e) => setBrCity(e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg p-2 font-semibold focus:outline-indigo-500" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">State</label>
                  <input type="text" required placeholder="Maharashtra" value={brState} onChange={(e) => setBrState(e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg p-2 font-semibold focus:outline-indigo-500" />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Warehouse Pincode Coverage</label>
                <input type="text" required placeholder="e.g. 411001" value={brPincode} onChange={(e) => setBrPincode(e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg p-2 font-semibold focus:outline-indigo-500 font-mono" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Manager Name</label>
                  <input type="text" placeholder="John Joshi" value={brManagerName} onChange={(e) => setBrManagerName(e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg p-2 font-semibold focus:outline-indigo-500" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Manager Phone</label>
                  <input type="text" placeholder="9876543210" value={brManagerPhone} onChange={(e) => setBrManagerPhone(e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg p-2 font-semibold focus:outline-indigo-500" />
                </div>
              </div>
              <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-2.5 rounded-xl text-xs shadow-xs">
                Register Warehouse Branch
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CONTACT REGISTER MODAL DIALOG */}
      {showContactModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 w-full max-w-md space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-sm font-extrabold text-slate-950">Add Contact Representative</h4>
              <button onClick={() => setShowContactModal(false)}><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={handleAddContactSubmit} className="space-y-3 text-xs">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Contact Name</label>
                <input type="text" required placeholder="e.g. Suresh Prabhu" value={contName} onChange={(e) => setContName(e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg p-2 font-semibold focus:outline-indigo-500" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Operational Role</label>
                <select value={contRole} onChange={(e) => setContRole(e.target.value as any)} className="w-full bg-white border border-slate-200 rounded-lg p-2 font-bold focus:outline-indigo-500 text-indigo-700">
                  <option value="Sales">Sales Manager</option>
                  <option value="Accounts">Accounts Lead</option>
                  <option value="Support">Helpdesk Specialist</option>
                  <option value="Warehouse">Inventory Dispatcher</option>
                  <option value="Purchase">Procurement Head</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Direct Email</label>
                <input type="email" required placeholder="suresh@company.com" value={contEmail} onChange={(e) => setContEmail(e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg p-2 font-semibold focus:outline-indigo-500" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Direct Mobile</label>
                <input type="tel" required placeholder="9821102910" value={contPhone} onChange={(e) => setContPhone(e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg p-2 font-semibold focus:outline-indigo-500" />
              </div>
              <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-2.5 rounded-xl text-xs shadow-xs">
                Save Contact Representative
              </button>
            </form>
          </div>
        </div>
      )}

      {/* RATING SUBMISSION MODAL DIALOG */}
      {showRatingModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 w-full max-w-md space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-sm font-extrabold text-slate-950">Add Partner Performance Audit Rating</h4>
              <button onClick={() => setShowRatingModal(false)}><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={handleAddRatingSubmit} className="space-y-3 text-xs">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Score (1 to 5 Stars)</label>
                <select value={ratingScore} onChange={(e) => setRatingScore(Number(e.target.value))} className="w-full bg-white border border-slate-200 rounded-lg p-2 font-bold focus:outline-indigo-500 text-amber-500">
                  <option value={5}>⭐⭐⭐⭐⭐ 5 Stars (Exceptional)</option>
                  <option value={4}>⭐⭐⭐⭐ 4 Stars (Highly Compliant)</option>
                  <option value={3}>⭐⭐⭐ 3 Stars (Acceptable)</option>
                  <option value={2}>⭐⭐ 2 Stars (Needs Improvement)</option>
                  <option value={1}>⭐ 1 Star (SLA Breach)</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Audit Category</label>
                <select value={ratingType} onChange={(e) => setRatingType(e.target.value as any)} className="w-full bg-white border border-slate-200 rounded-lg p-2 font-bold focus:outline-indigo-500 text-indigo-700">
                  <option value="Customer">Customer Direct rating</option>
                  <option value="Business">B2B Merchant Feedback</option>
                  <option value="Internal">Internal SLA Scorecard</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Auditor Name / Store Ref</label>
                <input type="text" required placeholder="e.g. Pune Central Depot" value={ratingReviewer} onChange={(e) => setRatingReviewer(e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg p-2 font-semibold focus:outline-indigo-500" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Audit Details / Feedback Notes</label>
                <textarea required placeholder="Explain audit remarks..." value={ratingText} rows={3} onChange={(e) => setRatingText(e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg p-2 font-semibold focus:outline-indigo-500" />
              </div>
              <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-2.5 rounded-xl text-xs shadow-xs">
                Submit Manual Rating Audit
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
