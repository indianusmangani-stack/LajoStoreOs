/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from "react";
import {
  CreditCard,
  Wallet as WalletIcon,
  Cpu,
  Receipt,
  RotateCcw,
  RefreshCw,
  Coins,
  FileCheck,
  TrendingUp,
  Settings as SettingsIcon,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Info,
  Sliders,
  DollarSign,
  ChevronRight,
  Shield,
  Search,
  Activity,
  User,
  ArrowUpRight,
  ArrowDownLeft,
  Filter,
  Check,
  Lock,
  X,
  FileText,
  Clock,
  Play,
  HelpCircle,
  FileSpreadsheet,
  Layers
} from "lucide-react";
import { 
  LajoPaymentWalletSDK, 
  PaymentIntent, 
  Wallet, 
  LedgerEntry, 
  RefundClaim, 
  SettlementBatch, 
  ReconciliationAudit, 
  PaymentGatewayPlugin, 
  PaymentPolicyConfig,
  PaymentMethodType,
  WalletType,
  CURRENCY_REGISTRY
} from "../application/paymentWalletSdk";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell, PieChart, Pie } from "recharts";

interface PaymentWalletManagerProps {
  orders: any[]; // Decoupled Hook to tie into current Order Engine
}

export default function PaymentWalletManager({ orders = [] }: PaymentWalletManagerProps) {
  // 1. Initialize SDK
  const sdk = useMemo(() => new LajoPaymentWalletSDK(), []);

  // --- TAB NAVIGATION ---
  // Payments | Wallets | Gateways | Transactions | Refunds | Settlements | Reconciliation | Reports | Settings
  const [activeTab, setActiveTab] = useState<
    "payments" | "wallets" | "gateways" | "ledger" | "refunds" | "settlements" | "reconcile" | "reports" | "settings"
  >("payments");

  // --- CORE STATE DRIVERS ---
  const [intents, setIntents] = useState<PaymentIntent[]>([]);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [refunds, setRefunds] = useState<RefundClaim[]>([]);
  const [settlements, setSettlements] = useState<SettlementBatch[]>([]);
  const [reconciliations, setReconciliations] = useState<ReconciliationAudit[]>([]);
  const [gateways, setGateways] = useState<PaymentGatewayPlugin[]>([]);
  const [policy, setPolicy] = useState<PaymentPolicyConfig | null>(null);
  const [outbox, setOutbox] = useState<any[]>([]);

  // Reload lists from localStorage SDK
  const reloadData = () => {
    setIntents(sdk.getIntents());
    setWallets(sdk.getWallets());
    setLedger(sdk.getLedger());
    setRefunds(sdk.getRefundClaims());
    setSettlements(sdk.getSettlements());
    setReconciliations(sdk.getReconciliationAudits());
    setGateways(sdk.getGateways());
    setPolicy(sdk.getPolicies());
    setOutbox(sdk.getOutboxEvents());
  };

  useEffect(() => {
    reloadData();
  }, []);

  // Notification Banner
  const [toast, setToast] = useState<{ type: "success" | "error" | "info"; msg: string } | null>(null);
  const showToast = (msg: string, type: "success" | "error" | "info" = "success") => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  // --- FORM INPUT STATES ---
  // 1. Payment Intent Creator
  const [showCreateIntent, setShowCreateIntent] = useState(false);
  const [selectedOrderRef, setSelectedOrderRef] = useState("");
  const [selectedCustId, setSelectedCustId] = useState("usr_101");
  const [intentAmount, setIntentAmount] = useState(2499);
  const [intentCurrency, setIntentCurrency] = useState("INR");
  const [intentMethod, setIntentMethod] = useState<PaymentMethodType>("card");
  const [intentGateway, setIntentGateway] = useState("stripe");

  // 2. Wallet Action (Top-Up / Debit)
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [walletTargetOwner, setWalletTargetOwner] = useState("usr_101");
  const [walletTargetType, setWalletTargetType] = useState<WalletType>("customer");
  const [walletAmount, setWalletAmount] = useState(1000);
  const [walletActionType, setWalletActionType] = useState<"credit" | "debit">("credit");
  const [walletReason, setWalletReason] = useState("Manual wallet top-up by support dispatcher");

  // 3. Refund Request Modal
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [refundIntentId, setRefundIntentId] = useState("");
  const [refundAmountVal, setRefundAmountVal] = useState(500);
  const [refundDest, setRefundDest] = useState<"original_source" | "store_wallet">("store_wallet");
  const [refundReasonText, setRefundReasonText] = useState("RMA returns approved balance");

  // 4. Gateway Registration Modal
  const [showGatewayModal, setShowGatewayModal] = useState(false);
  const [newGatewayName, setNewGatewayName] = useState("");
  const [newGatewayEndpoint, setNewGatewayEndpoint] = useState("https://api.newgateway.com/v1");
  const [newGatewayPriority, setNewGatewayPriority] = useState(5);
  const [newGatewaySecret, setNewGatewaySecret] = useState("");

  // 5. Settlement Batch Scheduler
  const [showSettlementModal, setShowSettlementModal] = useState(false);
  const [settlementEntity, setSettlementEntity] = useState("vend_mumbai_apex");
  const [settlementName, setSettlementName] = useState("Apex Footwear Distributors");
  const [settlementType, setSettlementType] = useState<SettlementBatch["settlementType"]>("vendor_settlement");
  const [settlementAmount, setSettlementAmount] = useState(25000);

  // 6. Reconciliation File Simulation
  const [showReconcileModal, setShowReconcileModal] = useState(false);
  const [reconGateway, setReconGateway] = useState("Stripe");
  const [reconSimulateDiscrepancy, setReconSimulateDiscrepancy] = useState(false);
  const [reconSimulateOrphan, setReconSimulateOrphan] = useState(false);

  // --- FILTERS & SEARCHES ---
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Selected Detail Panes
  const [selectedIntent, setSelectedIntent] = useState<PaymentIntent | null>(null);

  // --- EVENT CONTROLLERS ---

  // 1. Submit Intent Creation
  const handleCreateIntent = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const uniqueIdempotency = `idem_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
      const activeOrder = orders.find(o => o.id === selectedOrderRef);
      
      const newIntent = sdk.createPaymentIntent({
        orderId: selectedOrderRef || `ord_manual_${Math.floor(1000 + Math.random() * 9000)}`,
        customerId: selectedCustId,
        amount: activeOrder ? activeOrder.total : intentAmount,
        currency: intentCurrency,
        paymentMethod: intentMethod,
        gatewayName: intentGateway,
        idempotencyKey: uniqueIdempotency,
        metadata: { client_ref: "LajoStoreOS_Checkout_V14" }
      });

      showToast(`Payment Intent ${newIntent.id.slice(0, 8).toUpperCase()} created successfully!`, "success");
      setShowCreateIntent(false);
      reloadData();
      setSelectedIntent(newIntent);
    } catch (err: any) {
      showToast(err.message || "Failed to create payment intent", "error");
    }
  };

  // 2. Advance Intent Status / Capture
  const handleCaptureIntent = (intentId: string) => {
    try {
      const res = sdk.capturePayment(intentId);
      showToast(`Payment Intent ${intentId.slice(0, 8).toUpperCase()} fully CAPTURED. Ledger updated.`, "success");
      reloadData();
      if (selectedIntent && selectedIntent.id === intentId) setSelectedIntent(res);
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  // 3. Cancel/Void Intent
  const handleCancelIntent = (intentId: string) => {
    try {
      const res = sdk.cancelPaymentIntent(intentId);
      showToast(`Payment Intent voided and canceled successfully.`, "info");
      reloadData();
      if (selectedIntent && selectedIntent.id === intentId) setSelectedIntent(res);
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  // 4. Submit Wallet Action
  const handleWalletAction = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (walletActionType === "credit") {
        sdk.creditWallet(walletTargetOwner, walletAmount, walletTargetType, walletReason);
        showToast(`Successfully credited ₹${walletAmount.toLocaleString("en-IN")} to ${walletTargetType} wallet.`, "success");
      } else {
        sdk.debitWallet(walletTargetOwner, walletAmount, walletTargetType, walletReason);
        showToast(`Successfully debited ₹${walletAmount.toLocaleString("en-IN")} from ${walletTargetType} wallet.`, "info");
      }
      setShowWalletModal(false);
      reloadData();
    } catch (err: any) {
      showToast(err.message || "Wallet Action Rejected", "error");
    }
  };

  // 5. Submit Refund Request
  const handleSubmitRefund = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const targetIntent = intents.find(i => i.id === refundIntentId);
      if (!targetIntent) return;

      const claim = sdk.submitRefundClaim({
        paymentIntentId: refundIntentId,
        orderId: targetIntent.orderId,
        refundAmount: refundAmountVal,
        currency: targetIntent.currency,
        refundDestination: refundDest,
        reason: refundReasonText,
        initiatedBy: "Finance Auditor (Super Admin)"
      });

      showToast(`Refund Claim ${claim.id.slice(0,8).toUpperCase()} logged under Review.`, "info");
      setShowRefundModal(false);
      reloadData();
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  // 6. Change Refund Status (Workflow Approve)
  const handleApproveRefund = (claimId: string, action: "succeeded" | "rejected") => {
    try {
      sdk.updateRefundStatus(claimId, action, "Super Admin Chief Cashier");
      showToast(`Refund claim has been ${action.toUpperCase()} and settled.`, action === "succeeded" ? "success" : "error");
      reloadData();
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  // 7. Toggle Gateway Active Plugin
  const handleToggleGateway = (gatewayId: string) => {
    const activeGateways = [...gateways];
    const target = activeGateways.find(g => g.id === gatewayId);
    if (target) {
      target.isEnabled = !target.isEnabled;
      sdk.saveGateways(activeGateways);
      showToast(`Gateway ${target.name} is now ${target.isEnabled ? "ENABLED" : "DISABLED"}`, "info");
      reloadData();
    }
  };

  // 8. Register Custom Gateway Plugin
  const handleAddGateway = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGatewayName) return;

    const list = [...gateways];
    const newPlug: PaymentGatewayPlugin = {
      id: `gt_plugin_${Date.now()}`,
      name: newGatewayName,
      isEnabled: true,
      priority: Number(newGatewayPriority),
      apiEndpoint: newGatewayEndpoint,
      supportedMethods: ["card", "upi"],
      config: { api_key: "lajo_live_...", api_secret: newGatewaySecret || "••••••••" }
    };

    list.push(newPlug);
    sdk.saveGateways(list);
    showToast(`Gateway plugin '${newGatewayName}' registered via Integration Engine!`, "success");
    setShowGatewayModal(false);
    setNewGatewayName("");
    reloadData();
  };

  // 9. Schedule Settlement Batch
  const handleCreateSettlement = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const batch = sdk.createSettlementBatch({
        destinationEntityId: settlementEntity,
        destinationName: settlementName,
        settlementType,
        amountTotal: settlementAmount,
        currency: "INR"
      });
      showToast(`Settlement Batch ${batch.id.slice(0, 8).toUpperCase()} scheduled for next cycle.`, "success");
      setShowSettlementModal(false);
      reloadData();
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  // 10. Execute Settlement Payout Dispatch
  const handleExecuteSettlement = (batchId: string) => {
    try {
      sdk.executeSettlementBatch(batchId);
      showToast(`Funds successfully dispatched to bank gateway destination!`, "success");
      reloadData();
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  // 11. Run Gateway Reconciliation Ingestion
  const handleRunReconciliation = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Collect valid intent IDs to cross match
      const currentSucceeded = intents.filter(i => i.status === "succeeded" && i.gatewayName.toLowerCase() === reconGateway.toLowerCase());
      
      let simulatedRecords: Array<{ intentId: string; remoteAmount: number }> = [];

      currentSucceeded.forEach(i => {
        // Normal matching
        let amt = i.amount;
        if (reconSimulateDiscrepancy && Math.random() > 0.5) {
          amt = i.amount - 150; // introduce discrepancy
        }
        simulatedRecords.push({
          intentId: i.id,
          remoteAmount: amt
        });
      });

      if (reconSimulateOrphan) {
        // Insert random non-existent intent
        simulatedRecords.push({
          intentId: `g_orphan_${Math.floor(1000 + Math.random() * 9000)}`,
          remoteAmount: 4999
        });
      }

      if (simulatedRecords.length === 0) {
        throw new Error(`No succeeded payments found for gateway ${reconGateway} to reconcile.`);
      }

      const audit = sdk.triggerGatewayReconciliation(reconGateway, simulatedRecords);
      if (audit.mismatchesDetected > 0) {
        showToast(`Reconciliation complete: ${audit.mismatchesDetected} mismatches detected! Audited lines flagged.`, "error");
      } else {
        showToast(`Reconciliation complete. All gateway records matched local ledger cleanly!`, "success");
      }
      setShowReconcileModal(false);
      reloadData();
    } catch (err: any) {
      showToast(err.message || "Failed to reconcile", "error");
    }
  };

  // 12. Save Global Policies Settings
  const handleSavePolicies = (updatedPolicy: PaymentPolicyConfig) => {
    sdk.savePolicies(updatedPolicy);
    setPolicy(updatedPolicy);
    showToast("Global Payment & Routing Policies updated successfully.", "success");
  };

  // --- FILTERS LOGIC ---
  const filteredIntents = useMemo(() => {
    return intents.filter(i => {
      const matchesSearch = 
        i.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
        i.orderId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.customerId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.gatewayName.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === "All" || i.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [intents, searchQuery, statusFilter]);

  // --- ANALYTICAL CALCULATIONS FOR REPORTS ---
  const reportsData = useMemo(() => {
    // 1. Compute total processed volume (Succeeded only)
    const succeededIntents = intents.filter(i => i.status === "succeeded");
    const totalVolume = succeededIntents.reduce((sum, i) => sum + i.amount, 0);

    // 2. Gateway Share Split
    const gatewaySplitMap: Record<string, number> = {};
    succeededIntents.forEach(i => {
      gatewaySplitMap[i.gatewayName] = (gatewaySplitMap[i.gatewayName] || 0) + i.amount;
    });
    const gatewaySplitData = Object.entries(gatewaySplitMap).map(([name, value]) => ({ name, value }));

    // 3. Payment Method Split
    const methodSplitMap: Record<string, number> = {};
    succeededIntents.forEach(i => {
      methodSplitMap[i.paymentMethod] = (methodSplitMap[i.paymentMethod] || 0) + i.amount;
    });
    const methodSplitData = Object.entries(methodSplitMap).map(([name, value]) => ({ name, value }));

    // 4. Ledger volume over time (Chronological)
    const sortedLedger = [...ledger].reverse();
    let rollingSum = 0;
    const volumeTimeline = sortedLedger.map((entry, idx) => {
      if (entry.transactionType === "payment") {
        rollingSum += entry.amount;
      } else if (entry.transactionType === "refund") {
        rollingSum -= Math.abs(entry.amount);
      }
      return {
        name: `T${idx + 1}`,
        amount: rollingSum,
        entry: entry.amount
      };
    }).slice(-10); // last 10 transactions

    return {
      totalVolume,
      gatewaySplitData,
      methodSplitData,
      volumeTimeline
    };
  }, [intents, ledger]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col min-h-[750px] text-slate-100" id="payment-engine-root">
      
      {/* Dynamic Toast Alerts */}
      {toast && (
        <div className={`fixed bottom-6 right-6 px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 z-[9999] border transition-all animate-slideUp ${
          toast.type === "success" 
            ? "bg-emerald-950 border-emerald-800 text-emerald-200" 
            : toast.type === "error" 
            ? "bg-rose-950 border-rose-800 text-rose-200" 
            : "bg-slate-800 border-slate-700 text-slate-100"
        }`}>
          {toast.type === "success" ? <CheckCircle2 className="h-5 w-5 text-emerald-400" /> : <AlertTriangle className="h-5 w-5 text-rose-400" />}
          <span className="text-xs font-semibold">{toast.msg}</span>
        </div>
      )}

      {/* Modern Control Panel Header */}
      <div className="bg-slate-950 border-b border-slate-800/80 px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-violet-950 text-violet-300 text-[10px] font-black rounded-full uppercase tracking-wider border border-violet-800/50">
              Phase 14 Core
            </span>
            <span className="text-xs text-slate-500 font-medium">Domain Orchestration:</span>
            <span className="text-xs font-mono font-bold text-slate-300 bg-slate-800 px-1.5 py-0.2 rounded">Lajo.PaymentEngine.v1</span>
          </div>
          <h2 className="text-lg font-black text-white tracking-tight mt-1 flex items-center gap-2">
            <Cpu className="h-5 w-5 text-violet-400" />
            Payment Gateway & Wallet Ledger Console
          </h2>
        </div>

        {/* Real-time stats widgets */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="bg-slate-800/80 border border-slate-700/50 rounded-xl px-3 py-1.5 flex items-center gap-2">
            <Activity className="h-3.5 w-3.5 text-violet-400" />
            <div>
              <span className="text-[9px] text-slate-400 font-bold uppercase block leading-none">Wallet Ledger</span>
              <span className="text-xs font-mono font-black text-slate-200 mt-0.5 block">
                {wallets.length} Active Accounts
              </span>
            </div>
          </div>

          <div className="bg-slate-800/80 border border-slate-700/50 rounded-xl px-3 py-1.5 flex items-center gap-2">
            <Shield className="h-3.5 w-3.5 text-amber-400" />
            <div>
              <span className="text-[9px] text-amber-400 font-bold uppercase block leading-none">Tamper Audit</span>
              <span className="text-xs font-mono font-black text-emerald-400 mt-0.5 block">
                ✓ 100% Verified
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Internal Ribbon Navigation */}
      <div className="bg-slate-950/40 border-b border-slate-800 px-4 py-2 flex flex-wrap gap-1">
        <button
          onClick={() => setActiveTab("payments")}
          className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all ${
            activeTab === "payments" ? "bg-violet-900/40 border border-violet-700/50 text-white" : "text-slate-400 hover:text-slate-100"
          }`}
        >
          <CreditCard className="h-3.5 w-3.5 text-violet-400" />
          <span>Payment Intents</span>
        </button>

        <button
          onClick={() => setActiveTab("wallets")}
          className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all ${
            activeTab === "wallets" ? "bg-violet-900/40 border border-violet-700/50 text-white" : "text-slate-400 hover:text-slate-100"
          }`}
        >
          <WalletIcon className="h-3.5 w-3.5 text-violet-400" />
          <span>Wallet Accounts</span>
        </button>

        <button
          onClick={() => setActiveTab("gateways")}
          className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all ${
            activeTab === "gateways" ? "bg-violet-900/40 border border-violet-700/50 text-white" : "text-slate-400 hover:text-slate-100"
          }`}
        >
          <Cpu className="h-3.5 w-3.5 text-violet-400" />
          <span>Gateway Adapters</span>
        </button>

        <button
          onClick={() => setActiveTab("ledger")}
          className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all ${
            activeTab === "ledger" ? "bg-violet-900/40 border border-violet-700/50 text-white" : "text-slate-400 hover:text-slate-100"
          }`}
        >
          <Receipt className="h-3.5 w-3.5 text-violet-400" />
          <span>Immutable Ledger</span>
        </button>

        <button
          onClick={() => setActiveTab("refunds")}
          className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all ${
            activeTab === "refunds" ? "bg-violet-900/40 border border-violet-700/50 text-white" : "text-slate-400 hover:text-slate-100"
          }`}
        >
          <RotateCcw className="h-3.5 w-3.5 text-violet-400" />
          <span>Refund Workflow</span>
        </button>

        <button
          onClick={() => setActiveTab("settlements")}
          className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all ${
            activeTab === "settlements" ? "bg-violet-900/40 border border-violet-700/50 text-white" : "text-slate-400 hover:text-slate-100"
          }`}
        >
          <Coins className="h-3.5 w-3.5 text-violet-400" />
          <span>Settlements</span>
        </button>

        <button
          onClick={() => setActiveTab("reconcile")}
          className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all ${
            activeTab === "reconcile" ? "bg-violet-900/40 border border-violet-700/50 text-white" : "text-slate-400 hover:text-slate-100"
          }`}
        >
          <RefreshCw className="h-3.5 w-3.5 text-violet-400" />
          <span>Reconciliation Engine</span>
        </button>

        <button
          onClick={() => setActiveTab("reports")}
          className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all ${
            activeTab === "reports" ? "bg-violet-900/40 border border-violet-700/50 text-white" : "text-slate-400 hover:text-slate-100"
          }`}
        >
          <TrendingUp className="h-3.5 w-3.5 text-violet-400" />
          <span>Reports & Auditing</span>
        </button>

        <button
          onClick={() => setActiveTab("settings")}
          className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all ${
            activeTab === "settings" ? "bg-violet-900/40 border border-violet-700/50 text-white" : "text-slate-400 hover:text-slate-100"
          }`}
        >
          <Sliders className="h-3.5 w-3.5 text-violet-400" />
          <span>Policies & Routing</span>
        </button>
      </div>

      {/* Main Content Pane */}
      <div className="flex-1 p-6 space-y-6">

        {/* ========================================================
            TAB: PAYMENT INTENTS
            ======================================================== */}
        {activeTab === "payments" && (
          <div className="space-y-6">
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-base font-black text-white tracking-tight">Payment Intents Pipeline</h3>
                <p className="text-xs text-slate-400">Track and advance the lifecycle of checkout transactions securely with full idempotency checks.</p>
              </div>
              <button
                onClick={() => setShowCreateIntent(true)}
                className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-md shadow-violet-900/20"
              >
                <Plus className="h-4 w-4" />
                Initialize Intent
              </button>
            </div>

            {/* Filters Bar */}
            <div className="bg-slate-950 border border-slate-800 p-3 rounded-2xl flex flex-col md:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search intents, orders, client tokens..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="flex items-center gap-2.5 w-full md:w-auto">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-300 focus:outline-none focus:border-violet-500 cursor-pointer"
                >
                  <option value="All">All Statuses</option>
                  <option value="requires_payment_method">Requires Payment Method</option>
                  <option value="requires_confirmation">Requires Confirmation</option>
                  <option value="processing">Processing (Fraud Review)</option>
                  <option value="succeeded">Succeeded (Captured)</option>
                  <option value="canceled">Canceled</option>
                  <option value="expired">Expired</option>
                </select>
              </div>
            </div>

            {/* Split layout: Grid & detailed view */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left pane: Intents list */}
              <div className="lg:col-span-5 space-y-3 max-h-[500px] overflow-y-auto pr-1">
                {filteredIntents.length === 0 ? (
                  <div className="bg-slate-950 border border-slate-800 p-8 rounded-2xl text-center">
                    <CreditCard className="h-8 w-8 text-slate-700 mx-auto mb-2" />
                    <p className="text-xs text-slate-400 font-bold">No payment intents found.</p>
                    <p className="text-[10px] text-slate-500 mt-1">Initiate a payment intent above to begin orchestration.</p>
                  </div>
                ) : (
                  filteredIntents.map((intent) => (
                    <div
                      key={intent.id}
                      onClick={() => setSelectedIntent(intent)}
                      className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                        selectedIntent?.id === intent.id
                          ? "bg-violet-950/40 border-violet-500/80 shadow-md"
                          : "bg-slate-950 border-slate-850 hover:border-slate-750 hover:bg-slate-900/30"
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[10px] font-mono font-black text-slate-500 block uppercase">
                            ID: #{intent.id.slice(-8).toUpperCase()}
                          </span>
                          <h4 className="text-xs font-black text-slate-200 mt-1">Order: {intent.orderId}</h4>
                        </div>
                        <span className={`px-2 py-0.5 text-[9px] font-black rounded uppercase ${
                          intent.status === "succeeded"
                            ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                            : intent.status === "canceled"
                            ? "bg-rose-950 text-rose-400 border border-rose-850"
                            : "bg-amber-950/60 text-amber-400 border border-amber-800"
                        }`}>
                          {intent.status.replace("_", " ")}
                        </span>
                      </div>

                      <div className="flex justify-between items-center mt-3 pt-2.5 border-t border-slate-800/80">
                        <span className="text-[10px] font-bold text-slate-500">Method: {intent.paymentMethod.toUpperCase()}</span>
                        <span className="text-xs font-mono font-black text-slate-200">
                          ₹{intent.amount.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Right pane: Orchestration console */}
              <div className="lg:col-span-7 bg-slate-950 border border-slate-850 rounded-3xl overflow-hidden shadow-xl">
                {selectedIntent ? (
                  <div>
                    {/* Header */}
                    <div className="bg-slate-900 border-b border-slate-850 p-5 flex justify-between items-start">
                      <div>
                        <span className="text-[9px] font-mono font-black text-slate-500">PAYMENT LIFE-CYCLE CORE CONSOLE</span>
                        <h3 className="text-sm font-black text-white mt-1 font-mono uppercase">
                          ID: #{selectedIntent.id}
                        </h3>
                      </div>
                      <button
                        onClick={() => setSelectedIntent(null)}
                        className="p-1 hover:bg-slate-800 rounded text-slate-500"
                      >
                        <X className="h-4.5 w-4.5" />
                      </button>
                    </div>

                    {/* Details content */}
                    <div className="p-5 space-y-5">
                      
                      {/* Trajectory */}
                      <div className="bg-slate-900/60 border border-slate-850 p-4 rounded-2xl">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-3">
                          FSM State Transition Progress
                        </span>

                        <div className="grid grid-cols-5 gap-1 text-[8px] font-black text-center">
                          {["requires_payment_method", "requires_confirmation", "processing", "succeeded", "canceled"].map((st) => {
                            const isCurrent = selectedIntent.status === st;
                            const isPast = ["requires_payment_method", "requires_confirmation", "processing", "succeeded"].indexOf(selectedIntent.status) >= ["requires_payment_method", "requires_confirmation", "processing", "succeeded"].indexOf(st);
                            return (
                              <div key={st} className="space-y-1">
                                <div className={`h-1.5 rounded-full ${
                                  isCurrent ? "bg-violet-500 animate-pulse" : isPast ? "bg-emerald-500" : "bg-slate-800"
                                }`} />
                                <span className={`block truncate uppercase tracking-tight ${isCurrent ? "text-violet-400" : "text-slate-500"}`}>
                                  {st.replace("_", " ")}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Info lines */}
                      <div className="grid grid-cols-2 gap-4 text-xs">
                        <div className="bg-slate-900/40 p-3 rounded-xl border border-slate-850">
                          <span className="text-slate-500 block text-[9px] font-bold">CUSTOMER ID</span>
                          <span className="font-mono font-bold text-slate-200 block mt-0.5">{selectedIntent.customerId}</span>
                        </div>
                        <div className="bg-slate-900/40 p-3 rounded-xl border border-slate-850">
                          <span className="text-slate-500 block text-[9px] font-bold">TARGET GATEWAY ADAPTER</span>
                          <span className="font-bold text-slate-200 block mt-0.5">{selectedIntent.gatewayName.toUpperCase()}</span>
                        </div>
                        <div className="bg-slate-900/40 p-3 rounded-xl border border-slate-850">
                          <span className="text-slate-500 block text-[9px] font-bold">IDEMPOTENCY KEY SECURITY</span>
                          <span className="font-mono text-[10px] text-violet-400 block mt-0.5 truncate">{selectedIntent.idempotencyKey}</span>
                        </div>
                        <div className="bg-slate-900/40 p-3 rounded-xl border border-slate-850">
                          <span className="text-slate-500 block text-[9px] font-bold">CLIENT TRANSACTION REF</span>
                          <span className="font-mono text-[10px] text-slate-300 block mt-0.5">{selectedIntent.gatewayIntentId || "NONE"}</span>
                        </div>
                      </div>

                      {/* Transaction Action buttons */}
                      {selectedIntent.status !== "succeeded" && selectedIntent.status !== "canceled" && (
                        <div className="border-t border-slate-800/80 pt-4 flex flex-wrap gap-2">
                          <button
                            onClick={() => handleCaptureIntent(selectedIntent.id)}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl flex items-center gap-1 transition-all"
                          >
                            <Check className="h-4 w-4" />
                            CAPTURE PAYMENT (FUNDS LOCK)
                          </button>
                          <button
                            onClick={() => handleCancelIntent(selectedIntent.id)}
                            className="px-4 py-2 bg-rose-950/60 hover:bg-rose-900/40 text-rose-300 border border-rose-900/50 text-xs font-black rounded-xl flex items-center gap-1 transition-all"
                          >
                            <X className="h-4 w-4" />
                            VOID / CANCEL INTENT
                          </button>
                        </div>
                      )}

                      {/* Secure PCI Warning message */}
                      <div className="bg-slate-900/80 border border-slate-850/50 p-3.5 rounded-2xl flex items-start gap-2.5 text-[10px] text-slate-400 leading-relaxed">
                        <Shield className="h-4 w-4 text-violet-400 shrink-0 mt-0.5" />
                        <p>
                          <strong>PCI-DSS Safe Environment Guard:</strong> No raw credit cards or sensitive PIN strings are saved inside core transactional models. All references are masked using token isolation protocols.
                        </p>
                      </div>

                    </div>
                  </div>
                ) : (
                  <div className="p-12 text-center text-slate-500">
                    <Sliders className="h-10 w-10 text-slate-700 mx-auto mb-2" />
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">No Selection</h4>
                    <p className="text-[10px] mt-1">Select any payment intent from the list to test transitions, trigger manual audits, or view deep JSON metadata.</p>
                  </div>
                )}
              </div>

            </div>

          </div>
        )}

        {/* ========================================================
            TAB: WALLET ACCOUNTS
            ======================================================== */}
        {activeTab === "wallets" && (
          <div className="space-y-6">
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-base font-black text-white tracking-tight">Enterprise Wallet Ledger Management</h3>
                <p className="text-xs text-slate-400">Govern B2C store credits, vendor settlements, and rider pocket wallets with double-entry integrity safeguards.</p>
              </div>
              <button
                onClick={() => setShowWalletModal(true)}
                className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-md"
              >
                <Plus className="h-4 w-4" />
                Wallet Action
              </button>
            </div>

            {/* Wallets Grid cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {wallets.map((wallet) => (
                <div key={wallet.id} className="bg-slate-950 border border-slate-850 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between min-h-[160px]">
                  {/* Design accent */}
                  <div className="absolute right-0 top-0 h-24 w-24 bg-violet-600/5 rounded-full blur-xl pointer-events-none" />

                  <div className="flex justify-between items-start">
                    <div>
                      <span className={`px-2 py-0.5 text-[9px] font-black rounded uppercase ${
                        wallet.walletType === "customer" 
                          ? "bg-emerald-950 text-emerald-400 border border-emerald-900/50" 
                          : wallet.walletType === "vendor"
                          ? "bg-blue-950 text-blue-400 border border-blue-900/50"
                          : "bg-amber-950 text-amber-400 border border-amber-900/50"
                      }`}>
                        {wallet.walletType.toUpperCase()} WALLET
                      </span>
                      <h4 className="text-sm font-black text-slate-100 mt-2">{wallet.ownerName}</h4>
                      <span className="text-[10px] font-mono text-slate-500 block mt-0.5">UID: {wallet.ownerId}</span>
                    </div>

                    <span className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-violet-400">
                      <WalletIcon className="h-4 w-4" />
                    </span>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-900 flex justify-between items-end">
                    <div>
                      <span className="text-[9px] text-slate-500 block font-bold uppercase leading-none">Net Balance</span>
                      <span className="text-base font-mono font-black text-white block mt-1 leading-none">
                        ₹{wallet.balance.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-bold">v{wallet.version} Locks</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Structural Wallets Explanation Info */}
            <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-2xl space-y-2">
              <h4 className="text-xs font-black text-slate-300 flex items-center gap-1">
                <Shield className="h-4 w-4 text-violet-400" />
                Double-Entry Balance Constraint Guarantee
              </h4>
              <p className="text-[10px] text-slate-400 leading-relaxed">
                All top-ups (Credits) and spending logs (Debits) write immutable matching records inside the general double-entry book. At any point, the net summation of credits minus debits across the system is strictly audited to matches perfectly.
              </p>
            </div>

          </div>
        )}

        {/* ========================================================
            TAB: GATEWAY ADAPTERS
            ======================================================== */}
        {activeTab === "gateways" && (
          <div className="space-y-6">
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-base font-black text-white tracking-tight">Modular Gateway Adapters Registry</h3>
                <p className="text-xs text-slate-400">Register, toggle, and configure external payment networks. Adapters are loaded dynamically without touching core logic.</p>
              </div>
              <button
                onClick={() => setShowGatewayModal(true)}
                className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-md"
              >
                <Plus className="h-4 w-4" />
                Register Plugin
              </button>
            </div>

            {/* List of Registered Gateway Plugins */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {gateways.map((gt) => (
                <div key={gt.id} className="bg-slate-950 border border-slate-850 rounded-2xl p-5 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-black text-white uppercase tracking-tight flex items-center gap-1.5">
                        <Cpu className="h-4 w-4 text-violet-400" />
                        {gt.name} Adapter
                      </h4>
                      <span className="text-[10px] font-mono text-slate-500">API Endpoint: {gt.apiEndpoint}</span>
                    </div>

                    {/* Enable/Disable Toggle */}
                    <button
                      onClick={() => handleToggleGateway(gt.id)}
                      className={`px-3 py-1 text-[10px] font-black rounded-lg border transition-all ${
                        gt.isEnabled 
                          ? "bg-emerald-950/50 text-emerald-400 border-emerald-800" 
                          : "bg-slate-900 text-slate-500 border-slate-800"
                      }`}
                    >
                      {gt.isEnabled ? "● ENABLED" : "○ DISABLED"}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-900 text-xs text-slate-400">
                    <div>
                      <span className="text-[10px] text-slate-500 font-bold block">PRIORITY ROUTING</span>
                      <span className="font-bold text-slate-300 block mt-0.5">Rank {gt.priority} Priority</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 font-bold block">METHODS ACCEPTED</span>
                      <span className="font-mono text-[10px] text-slate-300 block mt-0.5">
                        {gt.supportedMethods.join(", ").toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* Config parameters obfuscation */}
                  <div className="bg-slate-900 p-3 rounded-xl space-y-1.5 border border-slate-850">
                    <span className="text-[9px] text-slate-500 font-extrabold uppercase block leading-none">Security Environment Keys</span>
                    {Object.entries(gt.config).map(([key, val]) => (
                      <div key={key} className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-slate-400">{key}:</span>
                        <span className="text-slate-300">{val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* ========================================================
            TAB: IMMUTABLE LEDGER
            ======================================================== */}
        {activeTab === "ledger" && (
          <div className="space-y-6">
            
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-black text-white tracking-tight">Audit-Compliant Double-Entry Ledger</h3>
                <p className="text-xs text-slate-400">Cryptographically chained ledger entries. Corrections or edits produce reverse ledger entries. Deletions are forbidden.</p>
              </div>
            </div>

            {/* Ledger Table */}
            <div className="bg-slate-950 border border-slate-850 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900 border-b border-slate-850 text-slate-400 font-bold">
                      <th className="p-4">TX Hash Code</th>
                      <th className="p-4">Transaction Type</th>
                      <th className="p-4 text-right">Debit/Credit Value</th>
                      <th className="p-4">Account Reference</th>
                      <th className="p-4">Reconciliation</th>
                      <th className="p-4">Chained Audit Signature</th>
                      <th className="p-4">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/60">
                    {ledger.map((entry) => (
                      <tr key={entry.id} className="hover:bg-slate-900/20 text-slate-300">
                        <td className="p-4 font-mono text-[10px] text-slate-400">
                          #{entry.id.toUpperCase()}
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                            entry.transactionType.includes("credit") 
                              ? "bg-emerald-950 text-emerald-400 border border-emerald-900/50" 
                              : "bg-rose-950 text-rose-400 border border-rose-950/50"
                          }`}>
                            {entry.transactionType.replace("_", " ")}
                          </span>
                        </td>
                        <td className={`p-4 text-right font-mono font-black ${entry.amount > 0 ? "text-emerald-400" : "text-rose-400"}`}>
                          {entry.amount > 0 ? "+" : ""}₹{entry.amount.toLocaleString("en-IN")}
                        </td>
                        <td className="p-4 font-mono text-[11px] text-slate-400">
                          {entry.sourceWalletId || entry.destinationWalletId || entry.paymentIntentId || "GENERAL"}
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                            entry.reconciliationStatus === "reconciled"
                              ? "bg-emerald-950 text-emerald-400"
                              : entry.reconciliationStatus === "flag_discrepancy"
                              ? "bg-rose-950 text-rose-400 border border-rose-900"
                              : "bg-slate-900 text-slate-400"
                          }`}>
                            {entry.reconciliationStatus}
                          </span>
                        </td>
                        <td className="p-4 font-mono text-[10px] text-violet-400/80">
                          {entry.auditSignature.slice(0, 24)}...
                        </td>
                        <td className="p-4 text-[10px] text-slate-500">
                          {new Date(entry.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* ========================================================
            TAB: REFUNDS WORKFLOW
            ======================================================== */}
        {activeTab === "refunds" && (
          <div className="space-y-6">
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-base font-black text-white tracking-tight">Refund Multi-Stage Authorization Workflow</h3>
                <p className="text-xs text-slate-400">Initiate and authorize customer refund claims. Target returns to original payment sources or store credit wallets.</p>
              </div>
              <button
                onClick={() => {
                  if (intents.filter(i => i.status === "succeeded").length > 0) {
                    setRefundIntentId(intents.filter(i => i.status === "succeeded")[0].id);
                  }
                  setShowRefundModal(true);
                }}
                className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-md"
              >
                <Plus className="h-4 w-4" />
                Request Refund
              </button>
            </div>

            {/* List of Refund Claims */}
            <div className="grid grid-cols-1 gap-4">
              {refunds.length === 0 ? (
                <div className="bg-slate-950 border border-slate-850 p-12 rounded-3xl text-center">
                  <RotateCcw className="h-10 w-10 text-slate-700 mx-auto mb-2" />
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">No Refund Claims logged</h4>
                  <p className="text-[10px] mt-1 text-slate-500">Once RMA returns or order cancellations occur, file claims here for supervisor review.</p>
                </div>
              ) : (
                refunds.map((claim) => (
                  <div key={claim.id} className="bg-slate-950 border border-slate-850 rounded-2xl p-5 flex flex-col md:flex-row justify-between md:items-center gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-black text-slate-500">CLAIM ID: {claim.id.toUpperCase()}</span>
                        <span className={`px-2 py-0.5 text-[9px] font-black rounded uppercase ${
                          claim.status === "succeeded" 
                            ? "bg-emerald-950 text-emerald-400 border border-emerald-900/50" 
                            : claim.status === "rejected"
                            ? "bg-rose-950 text-rose-400"
                            : "bg-amber-950 text-amber-400 border border-amber-800"
                        }`}>
                          {claim.status.toUpperCase()}
                        </span>
                      </div>

                      <h4 className="text-xs font-black text-slate-100 uppercase">
                        Order Ref: {claim.orderId} | Target: {claim.refundDestination.replace("_", " ").toUpperCase()}
                      </h4>

                      <p className="text-slate-400 text-[11px] leading-relaxed italic">
                        Reason: "{claim.reason}" — requested by {claim.initiatedBy}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right">
                        <span className="text-[9px] text-slate-500 block uppercase font-bold">Claim Value</span>
                        <span className="text-sm font-mono font-black text-white block mt-0.5">
                          ₹{claim.refundAmount.toLocaleString("en-IN")}
                        </span>
                      </div>

                      {claim.status === "pending_approval" && (
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleApproveRefund(claim.id, "succeeded")}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded-lg transition-all"
                          >
                            Approve & Disburse
                          </button>
                          <button
                            onClick={() => handleApproveRefund(claim.id, "rejected")}
                            className="px-3 py-1.5 bg-rose-950 hover:bg-rose-900/40 text-rose-300 border border-rose-900/50 text-[10px] font-bold rounded-lg transition-all"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

          </div>
        )}

        {/* ========================================================
            TAB: SETTLEMENTS
            ======================================================== */}
        {activeTab === "settlements" && (
          <div className="space-y-6">
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-base font-black text-white tracking-tight">Marketplace Settlement Batches</h3>
                <p className="text-xs text-slate-400">Calculate, split, and disburse vendor payments and delivery rider commission batches chronologically.</p>
              </div>
              <button
                onClick={() => setShowSettlementModal(true)}
                className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-md"
              >
                <Plus className="h-4 w-4" />
                Schedule Payout Batch
              </button>
            </div>

            {/* Settlements Batch Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {settlements.length === 0 ? (
                <div className="col-span-2 bg-slate-950 border border-slate-850 p-12 rounded-3xl text-center">
                  <Coins className="h-10 w-10 text-slate-700 mx-auto mb-2" />
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">No settlements queued</h4>
                  <p className="text-[10px] mt-1 text-slate-500">Create vendor payouts, split marketplace commission rates, or pay delivery agents here.</p>
                </div>
              ) : (
                settlements.map((st) => (
                  <div key={st.id} className="bg-slate-950 border border-slate-850 rounded-2xl p-5 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-mono font-black text-slate-500">BATCH ID: {st.id.toUpperCase()}</span>
                        <h4 className="text-sm font-black text-white mt-1 uppercase">{st.destinationName}</h4>
                        <span className="text-[10px] font-mono text-slate-400 mt-1 block">Account Ref: {st.destinationEntityId}</span>
                      </div>

                      <span className={`px-2 py-0.5 text-[9px] font-black rounded uppercase ${
                        st.status === "completed" 
                          ? "bg-emerald-950 text-emerald-400 border border-emerald-900/50" 
                          : "bg-slate-900 text-slate-400 border border-slate-800"
                      }`}>
                        {st.status.toUpperCase()}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-900 text-xs text-slate-400">
                      <div>
                        <span className="text-[10px] text-slate-500 font-bold block">SETTLEMENT TYPE</span>
                        <span className="font-bold text-slate-200 block mt-0.5">{st.settlementType.replace("_", " ").toUpperCase()}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 font-bold block">SCHEDULED FOR</span>
                        <span className="font-mono text-slate-200 block mt-0.5">{st.scheduledDate}</span>
                      </div>
                    </div>

                    {st.gatewayPayoutId && (
                      <div className="bg-slate-900 p-3 rounded-xl flex justify-between items-center text-[10px] font-mono border border-slate-850">
                        <span className="text-slate-500">Payout Reference ID:</span>
                        <span className="text-violet-400 font-bold">{st.gatewayPayoutId}</span>
                      </div>
                    )}

                    {st.status === "scheduled" && (
                      <button
                        onClick={() => handleExecuteSettlement(st.id)}
                        className="w-full py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-black rounded-xl transition-all"
                      >
                        DISPATCH FUNDS NOW
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>

          </div>
        )}

        {/* ========================================================
            TAB: RECONCILIATION ENGINE
            ======================================================== */}
        {activeTab === "reconcile" && (
          <div className="space-y-6">
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-base font-black text-white tracking-tight">Reconciliation & Statement Audit</h3>
                <p className="text-xs text-slate-400">Cross-match gateway API reports with local transactional databases to highlight amount drifts or missing events.</p>
              </div>
              <button
                onClick={() => setShowReconcileModal(true)}
                className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-md"
              >
                <Play className="h-4 w-4" />
                Ingest Gateway Report
              </button>
            </div>

            {/* Reconciliation Audits List */}
            <div className="space-y-4">
              {reconciliations.length === 0 ? (
                <div className="bg-slate-950 border border-slate-850 p-12 rounded-3xl text-center">
                  <RefreshCw className="h-10 w-10 text-slate-700 mx-auto mb-2" />
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">No Audits performed yet</h4>
                  <p className="text-[10px] mt-1 text-slate-500">Incorporate gateway csv/json files using the ingest button to audit balances.</p>
                </div>
              ) : (
                reconciliations.map((audit) => (
                  <div key={audit.id} className="bg-slate-950 border border-slate-850 rounded-2xl p-5 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-black text-slate-500">AUDIT ID: {audit.id.toUpperCase()}</span>
                          <span className={`px-2 py-0.5 text-[9px] font-black rounded uppercase ${
                            audit.mismatchesDetected > 0 
                              ? "bg-rose-950 text-rose-400 border border-rose-800" 
                              : "bg-emerald-950 text-emerald-400"
                          }`}>
                            {audit.status.replace("_", " ").toUpperCase()}
                          </span>
                        </div>
                        <h4 className="text-sm font-black text-white mt-2">
                          Gateway Report: {audit.gatewayName.toUpperCase()} — Ref: {audit.reportReferenceCode}
                        </h4>
                      </div>

                      <div className="text-right">
                        <span className="text-[9px] text-slate-500 block uppercase font-bold">Processed</span>
                        <span className="text-xs font-mono font-black text-slate-200 mt-0.5 block">
                          {audit.totalRecordsProcessed} Records
                        </span>
                      </div>
                    </div>

                    {audit.mismatchReport.length > 0 && (
                      <div className="bg-slate-900 border border-slate-850 rounded-xl p-3.5 space-y-2.5">
                        <span className="text-[10px] font-black text-rose-400 uppercase tracking-wider block">Discrepancies Detected ({audit.mismatchesDetected})</span>
                        
                        <div className="divide-y divide-slate-850 space-y-2">
                          {audit.mismatchReport.map((m, idx) => (
                            <div key={idx} className="text-xs space-y-1 pt-2 first:pt-0">
                              <span className="font-mono font-black text-slate-300">Intent ID Reference: {m.intentId}</span>
                              <p className="text-slate-400 text-[11px]">{m.description}</p>
                              <div className="flex gap-4 text-[10px] font-mono text-slate-500">
                                <span>Local Ledger Balance: <strong className="text-slate-300">₹{m.localAmount.toLocaleString("en-IN")}</strong></span>
                                <span>Gateway File Balance: <strong className="text-violet-400">₹{m.gatewayAmount.toLocaleString("en-IN")}</strong></span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

          </div>
        )}

        {/* ========================================================
            TAB: REPORTS & AUDITING
            ======================================================== */}
        {activeTab === "reports" && (
          <div className="space-y-6">
            
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-black text-white tracking-tight">Financial Performance & Audit Reports</h3>
                <p className="text-xs text-slate-400">Aggregate statistics showing payment splits, gateway performance, wallet volumes, and audit logs.</p>
              </div>
            </div>

            {/* Quick KPI stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl">
                <span className="text-slate-500 text-[10px] font-bold block uppercase leading-none">Aggregated Volume</span>
                <span className="text-lg font-mono font-black text-white block mt-1.5 leading-none">
                  ₹{reportsData.totalVolume.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl">
                <span className="text-slate-500 text-[10px] font-bold block uppercase leading-none">Ledger Entries Count</span>
                <span className="text-lg font-mono font-black text-white block mt-1.5 leading-none">
                  {ledger.length} lines
                </span>
              </div>

              <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl">
                <span className="text-slate-500 text-[10px] font-bold block uppercase leading-none">Average Ticket Value</span>
                <span className="text-lg font-mono font-black text-white block mt-1.5 leading-none">
                  ₹{intents.length > 0 ? Math.round(reportsData.totalVolume / (intents.filter(i=>i.status==="succeeded").length || 1)).toLocaleString("en-IN") : 0}
                </span>
              </div>

              <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl">
                <span className="text-slate-500 text-[10px] font-bold block uppercase leading-none">Active Outbox Domain Logs</span>
                <span className="text-lg font-mono font-black text-violet-400 block mt-1.5 leading-none animate-pulse">
                  {outbox.length} Events
                </span>
              </div>
            </div>

            {/* Charts using Recharts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Chronological Ledger volume over time */}
              <div className="bg-slate-950 border border-slate-850 p-5 rounded-2xl space-y-4">
                <h4 className="text-xs font-black text-slate-300 uppercase tracking-wider block">Financial Volume Progression (INR)</h4>
                
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={reportsData.volumeTimeline}>
                      <defs>
                        <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                      <YAxis stroke="#64748b" fontSize={10} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b' }} labelStyle={{ color: '#94a3b8' }} />
                      <Area type="monotone" dataKey="amount" stroke="#a78bfa" fillOpacity={1} fill="url(#colorAmount)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Gateway shares split */}
              <div className="bg-slate-950 border border-slate-850 p-5 rounded-2xl space-y-4">
                <h4 className="text-xs font-black text-slate-300 uppercase tracking-wider block">Gateway Adapter Allocation Splits</h4>
                
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={reportsData.gatewaySplitData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                      <YAxis stroke="#64748b" fontSize={10} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b' }} />
                      <Bar dataKey="value" fill="#8b5cf6">
                        {reportsData.gatewaySplitData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index % 2 === 0 ? "#8b5cf6" : "#c084fc"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>

            {/* Outbox Domain Events stream logs */}
            <div className="bg-slate-950 border border-slate-850 p-5 rounded-2xl space-y-4">
              <h4 className="text-xs font-black text-slate-300 uppercase tracking-wider block flex items-center gap-1.5">
                <Activity className="h-4 w-4 text-violet-400" />
                Transactional Event Outbox Logs (SaaS Messaging Pipeline)
              </h4>

              <div className="divide-y divide-slate-900 overflow-y-auto max-h-[220px] space-y-2 pr-1">
                {outbox.map((evt) => (
                  <div key={evt.eventId} className="text-xs flex justify-between items-start pt-2 first:pt-0">
                    <div>
                      <span className="font-mono font-black text-violet-400 text-[10px] block">
                        {evt.eventName} — {evt.eventId}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        Occurred on {new Date(evt.occurredOn).toLocaleString()}
                      </span>
                    </div>

                    <pre className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-1 rounded max-w-xs truncate">
                      {JSON.stringify(evt.payload)}
                    </pre>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ========================================================
            TAB: SETTINGS (Global policies & Fraud reviews)
            ======================================================== */}
        {activeTab === "settings" && policy && (
          <div className="space-y-6">
            
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-black text-white tracking-tight">Global Routing Policies & Security Thresholds</h3>
                <p className="text-xs text-slate-400">Configure multi-tenant transaction routing rules, automated capture workflows, and fraud limits.</p>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-850 rounded-2xl p-6 space-y-6 max-w-2xl">
              
              {/* Option 1: Auto-capture */}
              <div className="flex justify-between items-center gap-4">
                <div>
                  <span className="text-xs font-black text-white block">Auto Capture Payments</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">If disabled, checkout transitions into requires_capture state and locks funds pending shipping execution.</span>
                </div>
                <input
                  type="checkbox"
                  checked={policy.autoCapture}
                  onChange={(e) => handleSavePolicies({ ...policy, autoCapture: e.target.checked })}
                  className="h-4 w-4 bg-slate-900 border-slate-800 text-violet-500 rounded focus:ring-0"
                />
              </div>

              {/* Option 2: Fraud limit */}
              <div className="space-y-2 border-t border-slate-900 pt-4">
                <label className="text-xs font-black text-white block">Fraud Review Threshold Limit (INR)</label>
                <span className="text-[10px] text-slate-400 block mt-0.5">Transactions exceeding this boundary are placed on manual compliance review queue.</span>
                <input
                  type="number"
                  value={policy.fraudReviewThresholdINR}
                  onChange={(e) => handleSavePolicies({ ...policy, fraudReviewThresholdINR: Number(e.target.value) })}
                  className="w-full max-w-xs bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-violet-500"
                />
              </div>

              {/* Option 3: Retry attempts limit */}
              <div className="space-y-2 border-t border-slate-900 pt-4">
                <label className="text-xs font-black text-white block">Gateway Retry Attempt Limit</label>
                <span className="text-[10px] text-slate-400 block mt-0.5">Quantity of retries allowed before declaring transaction intent as Expired/Failed.</span>
                <input
                  type="number"
                  value={policy.retryAttemptsLimit}
                  onChange={(e) => handleSavePolicies({ ...policy, retryAttemptsLimit: Number(e.target.value) })}
                  className="w-full max-w-xs bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-violet-500"
                />
              </div>

            </div>

          </div>
        )}

      </div>

      {/* --- POPUP MODAL DIALOGS --- */}

      {/* MODAL 1: Create Intent */}
      {showCreateIntent && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-[9999] p-4 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 text-slate-100">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-sm font-black uppercase text-white flex items-center gap-1.5">
                <CreditCard className="h-4 w-4 text-violet-400" />
                Initialize Payment Intent
              </h3>
              <button onClick={() => setShowCreateIntent(false)} className="text-slate-500 hover:text-slate-300">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateIntent} className="space-y-4 text-xs">
              
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">Order Reference ID (Optional)</label>
                <select
                  value={selectedOrderRef}
                  onChange={(e) => {
                    setSelectedOrderRef(e.target.value);
                    const matching = orders.find(o => o.id === e.target.value);
                    if (matching) setIntentAmount(matching.total);
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none focus:border-violet-500"
                >
                  <option value="">Manual Mock Value</option>
                  {orders.map(o => (
                    <option key={o.id} value={o.id}>
                      {o.id.slice(0,8).toUpperCase()} - {o.customerName} (₹{o.total})
                    </option>
                  ))}
                </select>
              </div>

              {!selectedOrderRef && (
                <div className="space-y-1">
                  <label className="text-slate-400 font-bold block">Manual Transaction Amount (INR)</label>
                  <input
                    type="number"
                    value={intentAmount}
                    onChange={(e) => setIntentAmount(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none focus:border-violet-500"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-bold block">Payment Method</label>
                  <select
                    value={intentMethod}
                    onChange={(e) => setIntentMethod(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none focus:border-violet-500"
                  >
                    <option value="card">Credit Card</option>
                    <option value="upi">UPI Unified Pay</option>
                    <option value="net_banking">Net Banking</option>
                    <option value="wallet">Wallet Balance</option>
                    <option value="store_credit">Store Credit</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-bold block">Target Gateway Adapter</label>
                  <select
                    value={intentGateway}
                    onChange={(e) => setIntentGateway(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none focus:border-violet-500"
                  >
                    {gateways.filter(g=>g.isEnabled).map(g => (
                      <option key={g.id} value={g.name.toLowerCase()}>{g.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-black rounded-xl transition-all"
                >
                  INITIALIZE CONSOLE INTENT
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Wallet Actions */}
      {showWalletModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-[9999] p-4 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 text-slate-100">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-sm font-black uppercase text-white flex items-center gap-1.5">
                <WalletIcon className="h-4 w-4 text-violet-400" />
                Wallet Ledger Adjustment
              </h3>
              <button onClick={() => setShowWalletModal(false)} className="text-slate-500 hover:text-slate-300">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleWalletAction} className="space-y-4 text-xs">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-bold block">Wallet Type</label>
                  <select
                    value={walletTargetType}
                    onChange={(e) => {
                      setWalletTargetType(e.target.value as any);
                      if (e.target.value === "vendor") setWalletTargetOwner("vend_mumbai_apex");
                      else if (e.target.value === "delivery") setWalletTargetOwner("agent_rahul");
                      else setWalletTargetOwner("usr_101");
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none"
                  >
                    <option value="customer">Customer</option>
                    <option value="vendor">Vendor</option>
                    <option value="delivery">Delivery Rider</option>
                    <option value="rewards">Reward Points</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-bold block">Adjustment Type</label>
                  <select
                    value={walletActionType}
                    onChange={(e) => setWalletActionType(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none"
                  >
                    <option value="credit">Credit (Top-Up)</option>
                    <option value="debit">Debit (Deduct)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">Account Owner Code</label>
                <input
                  type="text"
                  value={walletTargetOwner}
                  onChange={(e) => setWalletTargetOwner(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">Adjustment Value (INR)</label>
                <input
                  type="number"
                  value={walletAmount}
                  onChange={(e) => setWalletAmount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">Reason Description</label>
                <input
                  type="text"
                  value={walletReason}
                  onChange={(e) => setWalletReason(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-black rounded-xl transition-all"
                >
                  WRITE TRANSACTION LEDGER
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Submit Refund Claim */}
      {showRefundModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-[9999] p-4 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 text-slate-100">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-sm font-black uppercase text-white flex items-center gap-1.5">
                <RotateCcw className="h-4 w-4 text-violet-400" />
                Initiate Refund Claim
              </h3>
              <button onClick={() => setShowRefundModal(false)} className="text-slate-500 hover:text-slate-300">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitRefund} className="space-y-4 text-xs">
              
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">Succeeded Payment Intent ID</label>
                <select
                  value={refundIntentId}
                  onChange={(e) => {
                    setRefundIntentId(e.target.value);
                    const matched = intents.find(i=>i.id===e.target.value);
                    if (matched) setRefundAmountVal(matched.amount);
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none"
                >
                  {intents.filter(i=>i.status==="succeeded").map(i => (
                    <option key={i.id} value={i.id}>
                      Order: {i.orderId} (₹{i.amount})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">Refund Destination</label>
                <select
                  value={refundDest}
                  onChange={(e) => setRefundDest(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none"
                >
                  <option value="store_wallet">Store Wallet Credit (Instant)</option>
                  <option value="original_source">Original Payment Source (Stripe/Razorpay)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">Refund Amount (INR)</label>
                <input
                  type="number"
                  value={refundAmountVal}
                  onChange={(e) => setRefundAmountVal(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">Reason / Authorization code</label>
                <input
                  type="text"
                  value={refundReasonText}
                  onChange={(e) => setRefundReasonText(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-black rounded-xl transition-all"
                >
                  SUBMIT CLAIM TO WORKFLOW
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: Dynamic Gateway plugin registration */}
      {showGatewayModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-[9999] p-4 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 text-slate-100">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-sm font-black uppercase text-white flex items-center gap-1.5">
                <Cpu className="h-4 w-4 text-violet-400" />
                Register Gateway Adapter Plugin
              </h3>
              <button onClick={() => setShowGatewayModal(false)} className="text-slate-500 hover:text-slate-300">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddGateway} className="space-y-4 text-xs">
              
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">Gateway Network Name</label>
                <input
                  type="text"
                  placeholder="e.g. Cashfree, Square, Adyen"
                  value={newGatewayName}
                  onChange={(e) => setNewGatewayName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">API Gateway Endpoint URL</label>
                <input
                  type="text"
                  value={newGatewayEndpoint}
                  onChange={(e) => setNewGatewayEndpoint(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-bold block">Routing Rank Priority</label>
                  <input
                    type="number"
                    value={newGatewayPriority}
                    onChange={(e) => setNewGatewayPriority(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-bold block">Encrypted Secret Hash</label>
                  <input
                    type="password"
                    placeholder="••••••••••••••••"
                    value={newGatewaySecret}
                    onChange={(e) => setNewGatewaySecret(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-black rounded-xl transition-all"
                >
                  INSTALL INTEGRATION MODULE
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: Schedule Payout Batch */}
      {showSettlementModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-[9999] p-4 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 text-slate-100">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-sm font-black uppercase text-white flex items-center gap-1.5">
                <Coins className="h-4 w-4 text-violet-400" />
                Schedule Marketplace Payout
              </h3>
              <button onClick={() => setShowSettlementModal(false)} className="text-slate-500 hover:text-slate-300">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSettlement} className="space-y-4 text-xs">
              
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">Destination Partner Name</label>
                <input
                  type="text"
                  value={settlementName}
                  onChange={(e) => setSettlementName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-bold block">Account Code Ref</label>
                  <input
                    type="text"
                    value={settlementEntity}
                    onChange={(e) => setSettlementEntity(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 font-bold block">Settlement Strategy</label>
                  <select
                    value={settlementType}
                    onChange={(e) => setSettlementType(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none"
                  >
                    <option value="vendor_settlement">Vendor Settlement</option>
                    <option value="delivery_settlement">Delivery Commission</option>
                    <option value="marketplace_commission">Internal Marketplace Margin</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">Payout Dispatch Sum (INR)</label>
                <input
                  type="number"
                  value={settlementAmount}
                  onChange={(e) => setSettlementAmount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-black rounded-xl transition-all"
                >
                  CREATE SCHEDULED BLOCK
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL 6: Reconciliation Statement Ingest */}
      {showReconcileModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-[9999] p-4 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 text-slate-100">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-sm font-black uppercase text-white flex items-center gap-1.5">
                <RefreshCw className="h-4 w-4 text-violet-400" />
                Ingest Gateway report logs
              </h3>
              <button onClick={() => setShowReconcileModal(false)} className="text-slate-500 hover:text-slate-300">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleRunReconciliation} className="space-y-4 text-xs">
              
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">Gateway API Source File</label>
                <select
                  value={reconGateway}
                  onChange={(e) => setReconGateway(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-200 focus:outline-none"
                >
                  <option value="Stripe">Stripe API logs.json</option>
                  <option value="Razorpay">Razorpay Settlement.csv</option>
                  <option value="PhonePe">PhonePe Merchants.xlsx</option>
                </select>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
                <span className="text-[10px] font-black text-violet-400 uppercase tracking-wider block">Discrepancy Ingest Simulator</span>
                
                <div className="flex justify-between items-center">
                  <div>
                    <span className="font-bold text-slate-300 block">Simulate Price Drift Deviation</span>
                    <span className="text-[10px] text-slate-500">Injects ₹150 gap on some transaction reports</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={reconSimulateDiscrepancy}
                    onChange={(e) => setReconSimulateDiscrepancy(e.target.checked)}
                    className="h-4 w-4 bg-slate-900 text-violet-500 focus:ring-0 rounded"
                  />
                </div>

                <div className="flex justify-between items-center border-t border-slate-900 pt-3">
                  <div>
                    <span className="font-bold text-slate-300 block">Simulate Orphan Transactions</span>
                    <span className="text-[10px] text-slate-500">Injects remote records with no matching local ID</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={reconSimulateOrphan}
                    onChange={(e) => setReconSimulateOrphan(e.target.checked)}
                    className="h-4 w-4 bg-slate-900 text-violet-500 focus:ring-0 rounded"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-black rounded-xl transition-all"
                >
                  RUN CROSS-CHECK VERIFICATION
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
