/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from "react";
import {
  Users,
  FileText,
  Plus,
  Trash2,
  ShoppingCart,
  Calendar,
  CreditCard,
  ChevronRight,
  Search,
  Activity,
  Check,
  TrendingUp,
  DollarSign,
  Layers,
  ArrowRight,
  Settings,
  ShieldAlert,
  CheckCircle2,
  Split,
  Truck,
  Layers3,
  RefreshCw,
  GitBranch,
  ArrowUpRight,
  Percent,
  X,
  FileSpreadsheet,
  Coins,
  Building2,
  Clock,
  Shield,
  HelpCircle,
  Lock,
  ChevronDown,
  AlertCircle,
  FileCheck,
  UserCheck,
  Sliders,
  Send,
  AlertTriangle
} from "lucide-react";
import { DemoUser, DemoOrder, Product } from "../types/store";
import { 
  LajoOrderSDK, 
  OrderHold, 
  Quotation, 
  RMAReturn, 
  FulfillmentPlan, 
  ShipmentPackage, 
  OutboxMessage,
  VALID_TRANSITIONS,
  OrderWorkflowException
} from "../application/orderSdk";

interface DemoUserOrderManagerProps {
  users: DemoUser[];
  orders: DemoOrder[];
  setUsers: (users: DemoUser[]) => void;
  setOrders: (orders: DemoOrder[]) => void;
  isSeeded: boolean;
  products?: Product[];
}

export default function DemoUserOrderManager({
  users,
  orders,
  setUsers,
  setOrders,
  isSeeded,
  products = []
}: DemoUserOrderManagerProps) {
  // Initialize SDK
  const sdk = useMemo(() => new LajoOrderSDK(), []);

  // Tabs: orders | quotes | rma | fulfillment | permissions | outbox | customers
  const [activeTab, setActiveTab] = useState<"orders" | "quotes" | "rma" | "fulfillment" | "permissions" | "outbox" | "customers">("orders");

  // Local state mirrored with SDK persistence
  const [holds, setHolds] = useState<OrderHold[]>([]);
  const [quotes, setQuotes] = useState<Quotation[]>([]);
  const [returns, setReturns] = useState<RMAReturn[]>([]);
  const [outbox, setOutbox] = useState<OutboxMessage[]>([]);
  const [plans, setPlans] = useState<FulfillmentPlan[]>([]);
  const [packages, setPackages] = useState<ShipmentPackage[]>([]);

  // Search/Filters for Orders
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  // Current Selected Order/Quote/RMA
  const [selectedOrder, setSelectedOrder] = useState<DemoOrder | null>(null);
  const [selectedQuote, setSelectedQuote] = useState<Quotation | null>(null);
  const [selectedRMA, setSelectedRMA] = useState<RMAReturn | null>(null);

  // Modals & Creators
  const [showAddOrderModal, setShowAddOrderModal] = useState(false);
  const [showAddQuoteModal, setShowAddQuoteModal] = useState(false);
  const [showAddRMAModal, setShowAddRMAModal] = useState(false);
  const [showAddHoldModal, setShowAddHoldModal] = useState(false);
  const [showAddUserModal, setShowAddUserModal] = useState(false);

  // Form Fields
  // 1. Order Creation
  const [newOrderCust, setNewOrderCust] = useState("");
  const [newOrderType, setNewOrderType] = useState<"B2C" | "B2B" | "POS">("B2C");
  const [newOrderTotal, setNewOrderTotal] = useState(2499);
  const [newOrderPo, setNewOrderPo] = useState("");
  const [newOrderCredit, setNewOrderCredit] = useState("Net 30");
  const [selectedProductSku, setSelectedProductSku] = useState("");
  const [newOrderQty, setNewOrderQty] = useState(1);

  // 2. Quote Creation
  const [quoteCustomerName, setQuoteCustomerName] = useState("");
  const [quoteCustomerEmail, setQuoteCustomerEmail] = useState("");
  const [quoteProductSku, setQuoteProductSku] = useState("");
  const [quoteQty, setQuoteQty] = useState(10);
  const [quoteOfferedPrice, setQuoteOfferedPrice] = useState(1200);
  const [quoteNotes, setQuoteNotes] = useState("Corporate wholesale trade package");

  // 3. RMA Creation
  const [rmaOrderId, setRmaOrderId] = useState("");
  const [rmaSku, rmaSetSku] = useState("");
  const [rmaQty, setRmaQty] = useState(1);
  const [rmaReason, setRmaReason] = useState<"fitment_issue" | "performance_failure" | "shipping_error" | "changed_mind">("fitment_issue");
  const [rmaPreference, setRmaPreference] = useState<"refund" | "replacement" | "store_credit">("refund");
  const [rmaCondition, setRmaCondition] = useState<"uninspected" | "perfect_resellable" | "damaged" | "opened_unusable">("uninspected");

  // 4. Hold Creation
  const [holdType, setHoldType] = useState<OrderHold["holdType"]>("fraud_review");
  const [holdReason, setHoldReason] = useState("");

  // 5. User Creation
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState<DemoUser["role"]>("Customer");
  const [newUserCompany, setNewUserCompany] = useState("");

  // Current active permission tester role
  const [activeTesterRole, setActiveTesterRole] = useState<"Super Admin" | "Sales Ops" | "Branch POS Cashier" | "Customer Support" | "End User">("Super Admin");

  // Load state from SDK on mount and intervals
  const reloadSDKData = () => {
    setHolds(sdk.getHolds());
    setQuotes(sdk.getQuotes());
    setReturns(sdk.getReturns());
    setOutbox(sdk.getOutbox());
    setPlans(sdk.getFulfillmentPlans());
    setPackages(sdk.getShipmentPackages());
  };

  useEffect(() => {
    reloadSDKData();
    const interval = setInterval(() => {
      reloadSDKData();
    }, 4000); // Polling for events processing status
    return () => clearInterval(interval);
  }, [sdk]);

  // Sync orders with selected order
  const syncSelectedOrder = (orderId: string) => {
    const fresh = orders.find(o => o.id === orderId);
    if (fresh) {
      setSelectedOrder(fresh);
    }
  };

  // Notification Toast State
  const [toast, setToast] = useState<{ type: "success" | "error" | "info"; msg: string } | null>(null);
  const showToast = (msg: string, type: "success" | "error" | "info" = "success") => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  // Filter Orders
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchesSearch = 
        o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) || 
        o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.customerEmail.toLowerCase().includes(searchQuery.toLowerCase());

      const statusVal = o.currentWorkflowStep || o.status || "draft";
      const matchesStatus = statusFilter === "All" || statusVal.toLowerCase() === statusFilter.toLowerCase();
      
      const typeVal = o.orderType || "B2C";
      const matchesType = typeFilter === "All" || typeVal.toLowerCase() === typeFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [orders, searchQuery, statusFilter, typeFilter]);

  // --- Transactions Handlers ---

  // Submit manual test order
  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrderCust) return;

    // Fetch product details
    const product = products.find(p => p.sku === selectedProductSku) || products[0];
    const itemPrice = product ? product.price : 1499;
    const itemName = product ? product.name : "Premium Trail Runners";

    const newOrder: DemoOrder = {
      id: `ord_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      customerName: newOrderCust,
      customerEmail: newOrderCust.replace(/\s+/g, "").toLowerCase() + "@demo.com",
      total: itemPrice * newOrderQty,
      itemsCount: newOrderQty,
      date: new Date().toLocaleDateString(),
      status: "draft",
      paymentStatus: "Unpaid",
      type: "Sales",
      orderType: newOrderType,
      poNumber: newOrderType === "B2B" ? (newOrderPo || `PO-${Math.floor(1000 + Math.random() * 9000)}`) : undefined,
      creditTerms: newOrderType === "B2B" ? newOrderCredit : undefined,
      currentWorkflowStep: "draft",
      items: [{ name: itemName, qty: newOrderQty, price: itemPrice }]
    };

    setOrders([newOrder, ...orders]);
    setShowAddOrderModal(false);
    showToast(`Order Draft ${newOrder.id.slice(0, 8).toUpperCase()} submitted successfully!`);
  };

  // State Transition advancement
  const handleTransitionStatus = (order: DemoOrder, nextStatus: string) => {
    // Check Permission Matrix first
    if (nextStatus === "cancelled" && activeTesterRole === "End User") {
      showToast("Access Denied: End Users cannot directly cancel or delete finalized orders in Lajo Store OS.", "error");
      return;
    }

    try {
      const res = sdk.transitionOrderStatus(order, nextStatus, orders, setOrders);
      if (res.success) {
        showToast(res.message, "success");
        reloadSDKData();
        // Update selected view
        setTimeout(() => syncSelectedOrder(order.id), 100);
      }
    } catch (err: any) {
      showToast(err.message || "Invalid state transition", "error");
    }
  };

  // Add order hold
  const handleApplyHold = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !holdReason) return;

    sdk.applyHold(selectedOrder.id, holdType, holdReason);
    showToast(`Compliance hold [${holdType.toUpperCase()}] placed successfully on order!`, "info");
    setHoldReason("");
    setShowAddHoldModal(false);
    reloadSDKData();
    syncSelectedOrder(selectedOrder.id);
  };

  // Release order hold
  const handleReleaseHold = (holdId: string) => {
    sdk.releaseHold(holdId, `Operator (${activeTesterRole})`, "Verified customer profile details.");
    showToast("Order hold released successfully. Workflow pipeline unblocked.", "success");
    reloadSDKData();
    if (selectedOrder) syncSelectedOrder(selectedOrder.id);
  };

  // Create Quotation (Sales Quote / B2B RFQ)
  const handleCreateQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteCustomerName) return;

    const product = products.find(p => p.sku === quoteProductSku) || products[0];
    const finalPrice = quoteOfferedPrice;
    const prodName = product ? product.name : "Premium Industrial Sourcing";

    sdk.createQuote({
      customerId: quoteCustomerEmail || "wholesale@client.in",
      customerName: quoteCustomerName,
      validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days validity
      currency: "INR",
      grandTotal: finalPrice * quoteQty,
      items: [{
        productId: product?.id || "prod_id",
        sku: product?.sku || "SKU-MOCK",
        name: prodName,
        qtyRequested: quoteQty,
        unitPriceOffered: finalPrice,
        discountAmount: 0,
        grandTotal: finalPrice * quoteQty
      }],
      termsConditions: "Subject to net-30 terms and priority logistics carrier availability."
    });

    setShowAddQuoteModal(false);
    showToast("B2B Sales Quotation generated successfully!", "success");
    reloadSDKData();
  };

  // Convert Quote to Order
  const handleConvertQuote = (quoteId: string) => {
    try {
      const newOrd = sdk.convertQuoteToOrder(quoteId, orders, setOrders);
      showToast(`Quotation converted! Created Order: ${newOrd.id.slice(0, 8).toUpperCase()}`, "success");
      reloadSDKData();
      setSelectedQuote(null);
      // Switch tab to orders
      setActiveTab("orders");
      setSelectedOrder(newOrd);
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  // Submit return (RMA) with checks
  const handleCreateRMA = (e: React.FormEvent) => {
    e.preventDefault();
    const order = orders.find(o => o.id === rmaOrderId);
    if (!order) {
      showToast("Selected order not found", "error");
      return;
    }

    const orderItem = order.items?.[0] || { name: "Product line", price: 1200 };

    try {
      sdk.submitRMA({
        orderId: order.id,
        orderNumber: order.id.slice(0, 8).toUpperCase(),
        customerName: order.customerName,
        resolutionPreference: rmaPreference,
        notes: "Automated RMA processing authorization code.",
        items: [{
          sku: rmaSku || "SKU-MOCK",
          name: orderItem.name,
          qtyOrdered: order.itemsCount,
          qtyReturned: rmaQty,
          qtyReceived: 0,
          conditionCode: rmaCondition,
          reasonCode: rmaReason
        }]
      });

      showToast("RMA Claim submitted and logged successfully!", "success");
      setShowAddRMAModal(false);
      reloadSDKData();
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  // Advance RMA state
  const handleUpdateRMAStatus = (rmaId: string, status: RMAReturn["status"], notes: string) => {
    sdk.updateRMAStatus(rmaId, status, notes);
    showToast(`RMA return status advanced to ${status.toUpperCase()}`, "info");
    reloadSDKData();
    setSelectedRMA(null);
  };

  // Sourcing planning splitter
  const handleGenerateFulfillment = (order: DemoOrder, strategy: "single_source" | "nearest_split" | "priority_allocation") => {
    const plan = sdk.generateFulfillmentPlan(order, strategy);
    showToast(`Fulfillment Allocation plan generated via strategy: ${strategy.replace("_", " ")}`, "success");
    reloadSDKData();
  };

  // Sourcing package picking and dispatch
  const handleProcessPackages = (order: DemoOrder, plan: FulfillmentPlan) => {
    // Hold check validation
    const activeHolds = holds.filter(h => h.orderId === order.id && h.status === "active");
    if (activeHolds.length > 0) {
      showToast(`Cannot dispatch: Order contains ${activeHolds.length} active hold locks!`, "error");
      return;
    }

    sdk.executeShipmentPackages(order, plan);
    showToast(`Shipment package generation initiated. Sourced items allocated to picking lists.`, "success");
    
    // Transition status to ready_to_ship automatically
    try {
      sdk.transitionOrderStatus(order, "ready_to_ship", orders, setOrders);
    } catch (e) {}

    reloadSDKData();
    syncSelectedOrder(order.id);
  };

  // Complete shipment status manually
  const handleCompleteShipmentPackage = (pkgId: string, status: ShipmentPackage["status"]) => {
    const pkgs = sdk.getShipmentPackages();
    const target = pkgs.find(p => p.id === pkgId);
    if (target) {
      target.status = status;
      if (status === "shipped") target.shippedAt = new Date().toISOString();
      if (status === "delivered") target.deliveredAt = new Date().toISOString();
      sdk.saveShipmentPackages(pkgs);
      showToast(`Package logistics status updated to ${status}`, "info");
      reloadSDKData();
    }
  };

  // Delete Order
  const handleDeleteOrder = (orderId: string) => {
    if (activeTesterRole !== "Super Admin") {
      showToast("Access Denied: Only Super Admins can delete or wipe transactional orders.", "error");
      return;
    }
    const updated = orders.filter(o => o.id !== orderId);
    setOrders(updated);
    setSelectedOrder(null);
    showToast("Order permanently removed from ledger.", "info");
  };

  // Add demo user
  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserEmail) return;

    const newUser: DemoUser = {
      id: `usr_${Date.now()}`,
      name: newUserName,
      email: newUserEmail,
      role: newUserRole,
      avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 500000)}?w=120&auto=format&fit=crop&q=60`,
      status: "active",
      accountType: newUserRole === "Business User" ? "B2B" : "B2C",
      companyName: newUserCompany || undefined,
      creditLimit: newUserRole === "Business User" ? 150000 : undefined
    };

    setUsers([newUser, ...users]);
    setShowAddUserModal(false);
    setNewUserName("");
    setNewUserEmail("");
    setNewUserCompany("");
    showToast(`User Profile for ${newUserName} registered successfully!`);
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-3xl overflow-hidden shadow-sm flex flex-col min-h-[750px]" id="order-engine-root">
      
      {/* Toast Alert */}
      {toast && (
        <div className={`fixed bottom-6 right-6 px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 z-[9999] border transition-all animate-slideUp ${
          toast.type === "success" 
            ? "bg-emerald-900 border-emerald-800 text-emerald-100" 
            : toast.type === "error" 
            ? "bg-rose-900 border-rose-800 text-rose-100" 
            : "bg-slate-900 border-slate-800 text-slate-100"
        }`}>
          {toast.type === "success" ? <CheckCircle2 className="h-5 w-5 text-emerald-400" /> : <ShieldAlert className="h-5 w-5 text-rose-400" />}
          <span className="text-xs font-semibold">{toast.msg}</span>
        </div>
      )}

      {/* Header Panel */}
      <div className="bg-white border-b border-slate-200 px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-black rounded-full uppercase tracking-wider border border-indigo-150">
              Phase 13 Core
            </span>
            <span className="text-xs text-slate-400 font-medium">Tenant isolation:</span>
            <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-1.5 py-0.2 rounded">tenant_lajo_global_01</span>
          </div>
          <h2 className="text-lg font-black text-slate-900 tracking-tight mt-1 flex items-center gap-2">
            <Sliders className="h-5 w-5 text-indigo-600" />
            Enterprise Order Orchestration Engine
          </h2>
        </div>

        {/* Dynamic Controls / Outbox Stats */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5 flex items-center gap-2">
            <Activity className="h-3.5 w-3.5 text-indigo-600 animate-pulse" />
            <div>
              <span className="text-[9px] text-slate-400 font-bold uppercase block leading-none">Outbox Logs</span>
              <span className="text-xs font-black text-slate-700 font-mono leading-none mt-0.5 block">
                {outbox.length} Events ({outbox.filter(o => o.status === "pending").length} Pending)
              </span>
            </div>
          </div>

          {/* Tester Role Selection */}
          <div className="bg-amber-50/60 border border-amber-200 rounded-xl px-3 py-1.5 flex items-center gap-2">
            <Shield className="h-3.5 w-3.5 text-amber-600" />
            <div>
              <span className="text-[9px] text-amber-600 font-bold uppercase block leading-none">Permission Tester</span>
              <select
                value={activeTesterRole}
                onChange={(e) => setActiveTesterRole(e.target.value as any)}
                className="bg-transparent border-none text-xs font-black text-amber-950 focus:outline-none p-0 mt-0.5 cursor-pointer"
              >
                <option value="Super Admin">Super Admin (All Access)</option>
                <option value="Sales Ops">Sales Ops</option>
                <option value="Branch POS Cashier">POS Cashier</option>
                <option value="Customer Support">Customer Support</option>
                <option value="End User">End User (B2C / Client)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-[600px]">
        
        {/* Module Nav sidebar */}
        <div className="lg:w-64 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 p-4 space-y-4">
          <div className="space-y-1.5">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block px-2.5">
              Engine Modules
            </span>
            <nav className="space-y-1">
              <button
                onClick={() => { setActiveTab("orders"); setSelectedOrder(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                  activeTab === "orders" ? "bg-indigo-50 text-indigo-700 shadow-xs" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <ShoppingCart className="h-4 w-4" />
                <span>Order state console</span>
              </button>

              <button
                onClick={() => { setActiveTab("quotes"); setSelectedQuote(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                  activeTab === "quotes" ? "bg-indigo-50 text-indigo-700 shadow-xs" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <FileText className="h-4 w-4" />
                <span>Wholesale Quote/RFQ</span>
              </button>

              <button
                onClick={() => { setActiveTab("rma"); setSelectedRMA(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                  activeTab === "rma" ? "bg-indigo-50 text-indigo-700 shadow-xs" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <RefreshCw className="h-4 w-4" />
                <span>Returns & RMA</span>
              </button>

              <button
                onClick={() => setActiveTab("fulfillment")}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                  activeTab === "fulfillment" ? "bg-indigo-50 text-indigo-700 shadow-xs" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Truck className="h-4 w-4" />
                <span>Fulfillment Sourcing</span>
              </button>

              <button
                onClick={() => setActiveTab("outbox")}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                  activeTab === "outbox" ? "bg-indigo-50 text-indigo-700 shadow-xs" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Layers3 className="h-4 w-4" />
                <span>Outbox Domain Events</span>
              </button>

              <button
                onClick={() => setActiveTab("permissions")}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                  activeTab === "permissions" ? "bg-indigo-50 text-indigo-700 shadow-xs" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Shield className="h-4 w-4" />
                <span>Role RBAC Matrix</span>
              </button>

              <button
                onClick={() => setActiveTab("customers")}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                  activeTab === "customers" ? "bg-indigo-50 text-indigo-700 shadow-xs" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Users className="h-4 w-4" />
                <span>Customer Directory</span>
              </button>
            </nav>
          </div>

          {/* Explanatory Context Info Box */}
          <div className="bg-indigo-950 text-white p-3.5 rounded-2xl space-y-1.5 shadow-sm text-[10px]">
            <span className="font-extrabold uppercase tracking-widest text-indigo-300 block">State Constraints</span>
            <p className="text-slate-300 leading-normal">
              State Transitions progress STRICTLY as:
            </p>
            <div className="font-mono text-indigo-200 mt-1 leading-tight text-[9px] space-y-0.5">
              <div>draft ➔ pending</div>
              <div>pending ➔ confirmed</div>
              <div>confirmed ➔ processing</div>
              <div>processing ➔ ready to ship</div>
              <div>ready to ship ➔ shipped</div>
              <div>shipped ➔ completed</div>
            </div>
            <p className="text-slate-300 leading-normal pt-1.5 border-t border-indigo-900/50">
              Active holds completely block shipment processing!
            </p>
          </div>
        </div>

        {/* Core Content Canvas */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          
          {/* ========================================================
              TAB: ORDER LIFECYCLE STATE CONSOLE
              ======================================================== */}
          {activeTab === "orders" && (
            <div className="space-y-6">
              
              {/* Header inside Canvas */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-base font-black text-slate-800 tracking-tight">Orders Lifecycle Management</h3>
                  <p className="text-xs text-slate-400">Validate items, check price drift, place compliance holds, and progress checkout status.</p>
                </div>
                <button
                  onClick={() => {
                    if (products.length > 0) setSelectedProductSku(products[0].sku);
                    setShowAddOrderModal(true);
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-xs shadow-indigo-100"
                >
                  <Plus className="h-4 w-4" />
                  Initiate Order Draft
                </button>
              </div>

              {/* Order Filtering Bar */}
              <div className="bg-white border border-slate-200 p-3 rounded-2xl flex flex-col md:flex-row items-center gap-3">
                <div className="relative flex-1 w-full">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search orders, emails, or hash IDs..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-1.5 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex items-center gap-2.5 w-full md:w-auto">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-600 focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Draft">Draft</option>
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Processing">Processing</option>
                    <option value="Ready_to_ship">Ready to Ship</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>

                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-600 focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="All">All Segments</option>
                    <option value="B2C">B2C Retail</option>
                    <option value="B2B">B2B Trade</option>
                    <option value="POS">POS Register</option>
                  </select>
                </div>
              </div>

              {/* Two Column Layout: Orders List + Order Detailed Pane */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Left Side: Orders List Grid */}
                <div className="lg:col-span-5 space-y-3 max-h-[550px] overflow-y-auto pr-1">
                  {filteredOrders.length === 0 ? (
                    <div className="bg-white border border-slate-150 p-8 rounded-2xl text-center">
                      <ShoppingCart className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-xs text-slate-400 font-bold">No orders match filter query.</p>
                      <p className="text-[10px] text-slate-300 mt-1">Submit a test order above to load data.</p>
                    </div>
                  ) : (
                    filteredOrders.map((order) => {
                      const activeH = holds.filter(h => h.orderId === order.id && h.status === "active");
                      const ordStatus = order.currentWorkflowStep || order.status || "draft";
                      return (
                        <div
                          key={order.id}
                          onClick={() => setSelectedOrder(order)}
                          className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                            selectedOrder?.id === order.id
                              ? "bg-indigo-50/50 border-indigo-400 shadow-3xs"
                              : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-3xs"
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-[10px] font-mono font-black text-slate-400 block uppercase">
                                #{order.id.slice(0, 8).toUpperCase()}
                              </span>
                              <h4 className="text-xs font-black text-slate-800 mt-0.5">{order.customerName}</h4>
                            </div>
                            <span className={`px-2.5 py-0.5 text-[9px] font-black rounded uppercase ${
                              ordStatus.toLowerCase() === "draft"
                                ? "bg-slate-100 text-slate-600"
                                : ordStatus.toLowerCase() === "pending"
                                ? "bg-amber-100 text-amber-700"
                                : ordStatus.toLowerCase() === "confirmed"
                                ? "bg-cyan-100 text-cyan-800"
                                : ordStatus.toLowerCase() === "processing"
                                ? "bg-indigo-100 text-indigo-800 animate-pulse"
                                : ordStatus.toLowerCase() === "ready_to_ship"
                                ? "bg-purple-100 text-purple-800"
                                : ordStatus.toLowerCase() === "shipped"
                                ? "bg-blue-100 text-blue-800"
                                : ordStatus.toLowerCase() === "completed"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-rose-100 text-rose-800"
                            }`}>
                              {ordStatus}
                            </span>
                          </div>

                          <div className="flex justify-between items-center mt-3 pt-2.5 border-t border-slate-100">
                            <span className="text-[10px] font-bold text-slate-400">{order.date}</span>
                            <div className="flex items-center gap-1.5">
                              {activeH.length > 0 && (
                                <span className="px-1.5 py-0.2 bg-rose-50 text-rose-700 border border-rose-200 text-[8px] font-extrabold rounded-md flex items-center gap-0.5">
                                  <ShieldAlert className="h-2.5 w-2.5" />
                                  HOLD
                                </span>
                              )}
                              <span className="text-xs font-black text-slate-700 font-mono">
                                ₹{order.total.toLocaleString("en-IN")}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Right Side: Detailed Dashboard Pane */}
                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-2xs">
                  {selectedOrder ? (
                    <div>
                      {/* Detailed Header */}
                      <div className="bg-slate-50 border-b border-slate-200 p-5 flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono font-black text-slate-400">ORDER REFRENCES ID</span>
                            <span className="bg-indigo-50 border border-indigo-150 px-2 py-0.5 rounded text-[9px] font-mono font-extrabold text-indigo-700 uppercase">
                              {selectedOrder.orderType || "B2C"} Segment
                            </span>
                          </div>
                          <h3 className="text-sm font-black text-slate-800 mt-1 uppercase font-mono">
                            #{selectedOrder.id.slice(0, 8).toUpperCase()} - {selectedOrder.customerName}
                          </h3>
                        </div>
                        <button
                          onClick={() => setSelectedOrder(null)}
                          className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-400"
                        >
                          <X className="h-4.5 w-4.5" />
                        </button>
                      </div>

                      <div className="p-5 space-y-5">
                        
                        {/* 1. STATE TRAJECTORY AND FLOW PROGRESSION */}
                        <div className="bg-slate-50/50 border border-slate-150 p-4 rounded-2xl space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">State Machine Pipeline Trajectory</span>
                            <span className="text-[9px] text-slate-500 font-bold">Lajo Workflow Orchestrated</span>
                          </div>

                          {/* Horizontal Stepper */}
                          <div className="grid grid-cols-6 gap-1 text-[9px] font-black">
                            {["draft", "pending", "confirmed", "processing", "ready_to_ship", "shipped", "completed"].map((st) => {
                              const activeSt = (selectedOrder.currentWorkflowStep || selectedOrder.status || "draft").toLowerCase();
                              const isCurrent = activeSt === st;
                              const isCompleted = ["draft", "pending", "confirmed", "processing", "ready_to_ship", "shipped", "completed"].indexOf(activeSt) >= ["draft", "pending", "confirmed", "processing", "ready_to_ship", "shipped", "completed"].indexOf(st);
                              
                              return (
                                <div key={st} className="text-center space-y-1">
                                  <div className={`h-2 rounded-full transition-all ${
                                    isCurrent 
                                      ? "bg-indigo-600 shadow-3xs" 
                                      : isCompleted 
                                      ? "bg-emerald-500" 
                                      : "bg-slate-200"
                                  }`} />
                                  <span className={`block truncate uppercase tracking-tight ${isCurrent ? "text-indigo-700 font-black" : "text-slate-400"}`}>
                                    {st.replace("_", " ")}
                                  </span>
                                </div>
                              );
                            })}
                          </div>

                          {/* Advance Controls */}
                          <div className="flex flex-wrap gap-2 pt-2">
                            {/* Compute the next available logical steps according to rules */}
                            {(() => {
                              const currentSt = (selectedOrder.currentWorkflowStep || selectedOrder.status || "draft").toLowerCase();
                              const nextSteps = VALID_TRANSITIONS[currentSt] || [];
                              if (nextSteps.length === 0) {
                                return <span className="text-[10px] text-slate-400 font-bold block">Reached End State pipeline. No subsequent transitions possible.</span>;
                              }
                              return nextSteps.map((step) => (
                                <button
                                  key={step}
                                  onClick={() => handleTransitionStatus(selectedOrder, step)}
                                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold rounded-lg flex items-center gap-1 transition-all"
                                >
                                  Advance to {step.toUpperCase()}
                                  <ArrowRight className="h-3 w-3" />
                                </button>
                              ));
                            })()}
                          </div>
                        </div>

                        {/* 2. PRICE DRIFT GUARD AUDITING */}
                        {products.length > 0 && (
                          <div className="p-3.5 rounded-2xl border bg-slate-50 border-slate-150 flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2.5">
                              <Shield className="h-5 w-5 text-indigo-600" />
                              <div>
                                <span className="font-extrabold text-slate-700 block text-[11px]">Price Drift Guard Audit</span>
                                {(() => {
                                  const audit = sdk.checkPriceDrift(selectedOrder, products);
                                  return (
                                    <span className="text-[10px] text-slate-400 block mt-0.5">
                                      Tolerance Limit: <strong className="text-slate-600">&lt;±0.5%</strong>. Calculated deviation:{" "}
                                      <strong className={`${audit.hasDrift ? "text-rose-600" : "text-emerald-600"}`}>
                                        {audit.differencePercent.toFixed(2)}%
                                      </strong>.
                                    </span>
                                  );
                                })()}
                              </div>
                            </div>
                            {(() => {
                              const audit = sdk.checkPriceDrift(selectedOrder, products);
                              return audit.hasDrift ? (
                                <span className="px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-[9px] font-black uppercase flex items-center gap-1">
                                  <AlertCircle className="h-3.5 w-3.5" />
                                  Suspended Drift
                                </span>
                              ) : (
                                <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-[9px] font-black uppercase flex items-center gap-1">
                                  <Check className="h-3.5 w-3.5" />
                                  Price Locked
                                </span>
                              );
                            })()}
                          </div>
                        )}

                        {/* 3. ACTIVE HOLDS LEDGER & COMPLIANCE RULES */}
                        <div className="border border-slate-150 rounded-2xl overflow-hidden">
                          <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-150 flex justify-between items-center">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Compliance Holds Ledger</span>
                            <button
                              onClick={() => setShowAddHoldModal(true)}
                              className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-0.5"
                            >
                              <Plus className="h-3 w-3" />
                              Apply Hold Lock
                            </button>
                          </div>

                          <div className="divide-y divide-slate-100 max-h-[150px] overflow-y-auto">
                            {holds.filter(h => h.orderId === selectedOrder.id).length === 0 ? (
                              <p className="text-[10px] text-slate-400 p-4 text-center">No compliance holds applied. Order is clean.</p>
                            ) : (
                              holds.filter(h => h.orderId === selectedOrder.id).map((hold) => (
                                <div key={hold.id} className="p-3 text-xs flex justify-between items-center">
                                  <div>
                                    <div className="flex items-center gap-1.5">
                                      <span className={`px-1.5 py-0.2 rounded text-[9px] font-extrabold ${
                                        hold.status === "active" 
                                          ? "bg-rose-50 border border-rose-200 text-rose-700" 
                                          : "bg-slate-100 text-slate-500"
                                      }`}>
                                        {hold.holdType.toUpperCase()}
                                      </span>
                                      <span className="text-[10px] font-mono text-slate-400">ID: {hold.id}</span>
                                    </div>
                                    <p className="text-[10px] text-slate-500 mt-1">{hold.reasonDescription}</p>
                                    {hold.status === "released" && (
                                      <p className="text-[9px] text-slate-400 italic mt-0.5">
                                        Released by {hold.releasedBy} on {new Date(hold.releasedAt!).toLocaleDateString()}
                                      </p>
                                    )}
                                  </div>

                                  {hold.status === "active" && (
                                    <button
                                      onClick={() => handleReleaseHold(hold.id)}
                                      className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[10px] font-bold rounded-lg transition-all"
                                    >
                                      Release Lock
                                    </button>
                                  )}
                                </div>
                              ))
                            )}
                          </div>
                        </div>

                        {/* 4. ITEMS DETAILS & SUMMARY */}
                        <div className="space-y-2">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Items & Pricing Lines Snapshot</span>
                          
                          <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4 space-y-3">
                            {selectedOrder.items?.map((item, idx) => (
                              <div key={idx} className="flex justify-between items-center text-xs text-slate-700">
                                <div>
                                  <span className="font-bold">{item.name}</span>
                                  <span className="text-slate-400 block text-[9px] font-mono mt-0.5">
                                    SKU: LAJO-RUN-PRO-RED-08 | Resv Code: resv_44bc1
                                  </span>
                                </div>
                                <div className="text-right">
                                  <span className="font-bold text-slate-600 block">x{item.qty}</span>
                                  <span className="font-mono text-slate-500 block text-[10px]">
                                    ₹{item.price.toLocaleString("en-IN")}
                                  </span>
                                </div>
                              </div>
                            ))}

                            <div className="border-t border-slate-200 pt-3 flex justify-between items-center">
                              <div>
                                <span className="text-[10px] text-slate-400 block">Total Invoice Grand Value</span>
                                <span className="text-sm font-black text-slate-800 font-mono">
                                  ₹{selectedOrder.total.toLocaleString("en-IN")}
                                </span>
                              </div>
                              <div className="flex gap-1">
                                {selectedOrder.orderType === "B2B" && (
                                  <>
                                    <span className="px-2 py-0.5 bg-cyan-50 text-cyan-700 border border-cyan-100 rounded text-[9px] font-black uppercase">
                                      Terms: {selectedOrder.creditTerms || "Net 30"}
                                    </span>
                                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 rounded text-[9px] font-black uppercase">
                                      Split Inv: {selectedOrder.isSplitInvoice ? "Active" : "Disabled"}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                      </div>

                      {/* Footer Actions */}
                      <div className="bg-slate-50 border-t border-slate-200 px-5 py-4 flex justify-between items-center">
                        <button
                          onClick={() => handleDeleteOrder(selectedOrder.id)}
                          className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-100 text-xs font-bold rounded-xl transition-all"
                        >
                          Cancel / Delete Order
                        </button>
                        <button
                          onClick={() => setSelectedOrder(null)}
                          className="px-4 py-1.5 bg-slate-900 hover:bg-slate-850 text-white text-xs font-bold rounded-xl transition-all"
                        >
                          Close Pane
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-12 text-center text-slate-400">
                      <FileSpreadsheet className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                      <h4 className="text-xs font-black text-slate-600 uppercase tracking-widest">Select an order</h4>
                      <p className="text-[10px] mt-1">Pick a checkout ledger from the left pane to explore full pipeline transitions, holds, and price audits.</p>
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

          {/* ========================================================
              TAB: B2B SALES QUOTATIONS & RFQ NEGOTIATION
              ======================================================== */}
          {activeTab === "quotes" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-base font-black text-slate-800 tracking-tight">Wholesale Sales Quotations & RFQs</h3>
                  <p className="text-xs text-slate-400">Manage draft iterations, validity expiry checks, and negotiate pricing prior to atomic Order conversion.</p>
                </div>
                <button
                  onClick={() => {
                    if (products.length > 0) setQuoteProductSku(products[0].sku);
                    setShowAddQuoteModal(true);
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-xs"
                >
                  <Plus className="h-4 w-4" />
                  Initiate B2B Quote
                </button>
              </div>

              {/* Quotes Grid / Table */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Left pane: list of quotes */}
                <div className="lg:col-span-5 space-y-3">
                  {quotes.length === 0 ? (
                    <div className="bg-white border border-slate-200 p-8 rounded-2xl text-center">
                      <FileSpreadsheet className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-xs text-slate-400 font-bold">No quotation documents generated.</p>
                      <button
                        onClick={() => setShowAddQuoteModal(true)}
                        className="text-xs text-indigo-600 font-bold mt-2"
                      >
                        Create first quotation ledger ➔
                      </button>
                    </div>
                  ) : (
                    quotes.map((q) => (
                      <div
                        key={q.id}
                        onClick={() => setSelectedQuote(q)}
                        className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                          selectedQuote?.id === q.id
                            ? "bg-indigo-50/50 border-indigo-400"
                            : "bg-white border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] font-mono font-black text-slate-400 block uppercase">
                              {q.quoteNumber}
                            </span>
                            <h4 className="text-xs font-black text-slate-800 mt-0.5">{q.customerName}</h4>
                          </div>
                          <span className={`px-2 py-0.5 text-[8px] font-black rounded uppercase ${
                            q.status === "draft"
                              ? "bg-slate-100 text-slate-600"
                              : q.status === "converted"
                              ? "bg-emerald-100 text-emerald-800"
                              : q.status === "expired"
                              ? "bg-rose-100 text-rose-800"
                              : "bg-amber-100 text-amber-800"
                          }`}>
                            {q.status}
                          </span>
                        </div>

                        <div className="flex justify-between items-center mt-3 pt-2 border-t border-slate-100 text-[10px]">
                          <span className="text-slate-400 font-bold">Expires: {new Date(q.validUntil).toLocaleDateString()}</span>
                          <span className="font-mono font-black text-slate-700">₹{q.grandTotal.toLocaleString("en-IN")}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Right Pane: Quote details and conversion */}
                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-2xs">
                  {selectedQuote ? (
                    <div>
                      <div className="bg-slate-50 border-b border-slate-200 p-5 flex justify-between items-center">
                        <div>
                          <span className="text-[9px] font-mono font-black text-slate-400 block uppercase">B2B QUOTATION AGREEMENT</span>
                          <h3 className="text-sm font-black text-slate-800 mt-0.5 uppercase font-mono">
                            {selectedQuote.quoteNumber} — {selectedQuote.customerName}
                          </h3>
                        </div>
                        <button onClick={() => setSelectedQuote(null)} className="p-1 hover:bg-slate-200 rounded-lg text-slate-400">
                          <X className="h-4.5 w-4.5" />
                        </button>
                      </div>

                      <div className="p-5 space-y-4">
                        
                        {/* Quote Stats */}
                        <div className="grid grid-cols-3 gap-3">
                          <div className="bg-slate-50 border border-slate-150 p-3 rounded-xl">
                            <span className="text-[9px] text-slate-400 font-bold block uppercase">Client Segment</span>
                            <span className="text-xs font-black text-slate-700 mt-1 block">Wholesale Trade</span>
                          </div>
                          <div className="bg-slate-50 border border-slate-150 p-3 rounded-xl">
                            <span className="text-[9px] text-slate-400 font-bold block uppercase">Revisions Count</span>
                            <span className="text-xs font-black text-slate-700 mt-1 block">Rev #{selectedQuote.revisionCount}</span>
                          </div>
                          <div className="bg-slate-50 border border-slate-150 p-3 rounded-xl">
                            <span className="text-[9px] text-slate-400 font-bold block uppercase">Valid Until</span>
                            <span className="text-xs font-black text-slate-700 mt-1 block font-mono text-indigo-600">
                              {new Date(selectedQuote.validUntil).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        {/* Items listed */}
                        <div className="space-y-2">
                          <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Negotiated Line Items</span>
                          <div className="bg-slate-50 border border-slate-150 p-4 rounded-2xl space-y-3">
                            {selectedQuote.items.map((it, idx) => (
                              <div key={idx} className="flex justify-between items-center text-xs">
                                <div>
                                  <span className="font-bold text-slate-800">{it.name}</span>
                                  <span className="text-[9px] text-slate-400 block mt-0.5">SKU: {it.sku}</span>
                                </div>
                                <div className="text-right">
                                  <span className="font-bold text-slate-600 block">x{it.qtyRequested}</span>
                                  <span className="font-mono text-slate-500 block">₹{it.unitPriceOffered.toLocaleString("en-IN")}</span>
                                </div>
                              </div>
                            ))}

                            <div className="border-t border-slate-200 pt-3 flex justify-between items-center">
                              <span className="text-xs font-bold text-slate-600">Agreed Contract Value:</span>
                              <span className="font-mono font-black text-indigo-600 text-sm">₹{selectedQuote.grandTotal.toLocaleString("en-IN")}</span>
                            </div>
                          </div>
                        </div>

                        {/* Terms Conditions */}
                        <div className="bg-amber-50/20 border border-amber-200 p-3.5 rounded-2xl text-xs space-y-1">
                          <span className="font-bold text-amber-900 flex items-center gap-1">
                            <Lock className="h-3.5 w-3.5 text-amber-700" />
                            Wholesale Contract Agreement Conditions
                          </span>
                          <p className="text-[10px] text-slate-500 italic leading-relaxed">{selectedQuote.termsConditions}</p>
                        </div>

                        {/* Atomic Reservation and Conversion Button */}
                        {selectedQuote.status !== "converted" && selectedQuote.status !== "expired" && (
                          <div className="pt-2">
                            <button
                              onClick={() => handleConvertQuote(selectedQuote.id)}
                              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5"
                            >
                              <FileCheck className="h-4.5 w-4.5" />
                              Convert Quote to Confirmed Order (Atomic Reservation)
                            </button>
                            <p className="text-[9px] text-slate-400 text-center mt-2">
                              Checks stock availability via Inventory SDK and generates Sales Order with net-30 credit terms.
                            </p>
                          </div>
                        )}

                        {selectedQuote.status === "converted" && (
                          <div className="bg-emerald-50 text-emerald-800 p-3.5 border border-emerald-200 rounded-2xl text-xs flex justify-between items-center">
                            <span>Successfully converted into live Sales Order.</span>
                            <span className="font-mono font-bold">ORD REFRENCES: {selectedQuote.convertedOrderId?.slice(0, 8).toUpperCase()}</span>
                          </div>
                        )}

                      </div>
                    </div>
                  ) : (
                    <div className="p-12 text-center text-slate-400">
                      <FileSpreadsheet className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                      <h4 className="text-xs font-black text-slate-600 uppercase tracking-widest">Select Quotation Draft</h4>
                      <p className="text-[10px] mt-1">Review negotiable corporate quotation terms and convert them into official purchase ledgers.</p>
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

          {/* ========================================================
              TAB: RETURNS (RMA Claim Process)
              ======================================================== */}
          {activeTab === "rma" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-base font-black text-slate-800 tracking-tight">RMA Return Authorization Console</h3>
                  <p className="text-xs text-slate-400">Authorize returned goods, process condition inspections, and credit refunds under Zero Residual locks.</p>
                </div>
                <button
                  onClick={() => {
                    if (orders.length > 0) {
                      setRmaOrderId(orders[0].id);
                      rmaSetSku("LAJO-RUN-PRO-RED-08");
                    }
                    setShowAddRMAModal(true);
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-xs"
                >
                  <Plus className="h-4 w-4" />
                  Initiate Return (RMA)
                </button>
              </div>

              {/* RMA returns layout split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Left Panel: RMA Claims list */}
                <div className="lg:col-span-5 space-y-3">
                  {returns.length === 0 ? (
                    <div className="bg-white border border-slate-200 p-8 rounded-2xl text-center">
                      <RefreshCw className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-xs text-slate-400 font-bold">No active return authorizations logged.</p>
                      <p className="text-[10px] text-slate-300 mt-1">Submit an RMA claim from the top action.</p>
                    </div>
                  ) : (
                    returns.map((r) => (
                      <div
                        key={r.id}
                        onClick={() => setSelectedRMA(r)}
                        className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                          selectedRMA?.id === r.id
                            ? "bg-indigo-50/50 border-indigo-400"
                            : "bg-white border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] font-mono font-black text-slate-400 block uppercase">
                              {r.returnNumber}
                            </span>
                            <h4 className="text-xs font-black text-slate-800 mt-0.5">{r.customerName}</h4>
                          </div>
                          <span className={`px-2 py-0.5 text-[8px] font-black rounded uppercase ${
                            r.status === "completed"
                              ? "bg-emerald-100 text-emerald-800"
                              : r.status === "rejected"
                              ? "bg-rose-100 text-rose-800"
                              : "bg-amber-100 text-amber-800 animate-pulse"
                          }`}>
                            {r.status}
                          </span>
                        </div>

                        <div className="flex justify-between items-center mt-3 pt-2 border-t border-slate-100 text-[10px]">
                          <span className="text-slate-400 font-bold">Pref: {r.resolutionPreference.toUpperCase()}</span>
                          <span className="font-mono font-black text-slate-700">₹{r.refundAmount.toLocaleString("en-IN")}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Right Panel: detailed claim inspection */}
                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-2xs">
                  {selectedRMA ? (
                    <div>
                      <div className="bg-slate-50 border-b border-slate-200 p-5 flex justify-between items-center">
                        <div>
                          <span className="text-[9px] font-mono font-black text-slate-400 block uppercase">RMA AUTHORIZATION & VERIFICATION</span>
                          <h3 className="text-sm font-black text-slate-800 mt-0.5 uppercase font-mono">
                            {selectedRMA.returnNumber} — {selectedRMA.customerName}
                          </h3>
                        </div>
                        <button onClick={() => setSelectedRMA(null)} className="p-1 hover:bg-slate-200 rounded-lg text-slate-400">
                          <X className="h-4.5 w-4.5" />
                        </button>
                      </div>

                      <div className="p-5 space-y-4">
                        
                        {/* Summary details */}
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-slate-50 border border-slate-150 p-3 rounded-xl text-xs">
                            <span className="text-[9px] text-slate-400 font-bold block uppercase">Resolution Pref</span>
                            <span className="text-xs font-black text-slate-700 mt-1 block uppercase">{selectedRMA.resolutionPreference}</span>
                          </div>
                          <div className="bg-slate-50 border border-slate-150 p-3 rounded-xl text-xs">
                            <span className="text-[9px] text-slate-400 font-bold block uppercase">Est Refund Credit</span>
                            <span className="text-xs font-black text-slate-700 mt-1 block font-mono">₹{selectedRMA.refundAmount.toLocaleString("en-IN")}</span>
                          </div>
                        </div>

                        {/* Return item lines and inspection condition */}
                        <div className="space-y-2">
                          <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Returned Line Items</span>
                          <div className="bg-slate-50 border border-slate-150 p-4 rounded-2xl space-y-3">
                            {selectedRMA.items.map((it, idx) => (
                              <div key={idx} className="space-y-2 text-xs">
                                <div className="flex justify-between items-center">
                                  <div>
                                    <span className="font-bold text-slate-800">{it.name}</span>
                                    <span className="text-[9px] text-slate-400 block mt-0.5">SKU: {it.sku}</span>
                                  </div>
                                  <span className="font-mono font-bold text-slate-600 bg-slate-200/50 px-2 py-0.5 rounded text-[10px]">
                                    Qty Returned: {it.qtyReturned}
                                  </span>
                                </div>

                                <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-200/40">
                                  <div>
                                    <span className="text-[9px] text-slate-400 block uppercase font-bold">Reason Code</span>
                                    <span className="text-[10px] font-semibold text-slate-700 uppercase block mt-0.5">{it.reasonCode.replace("_", " ")}</span>
                                  </div>
                                  <div>
                                    <span className="text-[9px] text-slate-400 block uppercase font-bold">Condition Code</span>
                                    <span className={`text-[10px] font-black uppercase block mt-0.5 ${
                                      it.conditionCode === "perfect_resellable" ? "text-emerald-600" : "text-amber-600"
                                    }`}>
                                      {it.conditionCode.replace("_", " ")}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Notes logs */}
                        <div className="bg-slate-50 p-3.5 border border-slate-150 rounded-2xl text-xs space-y-1">
                          <span className="font-bold text-slate-500 block uppercase text-[9px]">Activity Logs</span>
                          <pre className="font-mono text-[9px] text-slate-600 whitespace-pre-wrap leading-relaxed">{selectedRMA.notes}</pre>
                        </div>

                        {/* RMA Advance buttons */}
                        {selectedRMA.status === "submitted" && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleUpdateRMAStatus(selectedRMA.id, "approved", "Approved package receipt return authorization.")}
                              className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all"
                            >
                              Approve Return Authorization
                            </button>
                            <button
                              onClick={() => handleUpdateRMAStatus(selectedRMA.id, "rejected", "Rejected due to warranty boundaries overlap.")}
                              className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold rounded-xl transition-all"
                            >
                              Reject RMA
                            </button>
                          </div>
                        )}

                        {selectedRMA.status === "approved" && (
                          <button
                            onClick={() => handleUpdateRMAStatus(selectedRMA.id, "received", "Merchant warehouse received package box physically.")}
                            className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all"
                          >
                            Mark as Package Received
                          </button>
                        )}

                        {selectedRMA.status === "received" && (
                          <button
                            onClick={() => handleUpdateRMAStatus(selectedRMA.id, "completed", "Inspection concluded. Refunding client account/issuing store credit.")}
                            className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all"
                          >
                            Finalize Inspection & Issue Settlement
                          </button>
                        )}

                        {selectedRMA.status === "completed" && (
                          <div className="bg-emerald-50 text-emerald-800 p-3 border border-emerald-200 rounded-2xl text-xs font-semibold text-center">
                            ✔ RMA Authorization Settlement completed and fully settled.
                          </div>
                        )}

                      </div>
                    </div>
                  ) : (
                    <div className="p-12 text-center text-slate-400">
                      <RefreshCw className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                      <h4 className="text-xs font-black text-slate-600 uppercase tracking-widest">Select RMA Request</h4>
                      <p className="text-[10px] mt-1">Audit returns, examine condition codes, and process store-credit/refunds.</p>
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

          {/* ========================================================
              TAB: FULFILLMENT PLANNING & SPLITTING
              ======================================================== */}
          {activeTab === "fulfillment" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-black text-slate-800 tracking-tight">Fulfillment & Sourcing Planning Splitter</h3>
                <p className="text-xs text-slate-400">Review warehouse sourcing strategies and dispatch packing lists for ready orders.</p>
              </div>

              {/* Sourcing planning lists */}
              <div className="bg-white border border-slate-200 rounded-3xl p-5 space-y-5">
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Awaiting Sourcing Decisions</span>
                
                <div className="divide-y divide-slate-100">
                  {orders.filter(o => ["confirmed", "processing"].includes((o.currentWorkflowStep || o.status || "draft").toLowerCase())).length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center">No orders currently awaiting sourcing allocation rules.</p>
                  ) : (
                    orders.filter(o => ["confirmed", "processing"].includes((o.currentWorkflowStep || o.status || "draft").toLowerCase())).map((order) => {
                      const activePlan = plans.find(p => p.orderId === order.id);
                      const hasActiveHolds = holds.some(h => h.orderId === order.id && h.status === "active");

                      return (
                        <div key={order.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 first:pt-0 last:pb-0">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-black text-xs text-slate-800">#{order.id.slice(0, 8).toUpperCase()}</span>
                              <span className="text-[10px] text-slate-400 font-bold">{order.customerName}</span>
                            </div>
                            <span className="text-[10px] text-slate-400 mt-1 block">Value: ₹{order.total} | Items count: {order.itemsCount}</span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {hasActiveHolds && (
                              <span className="px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-150 text-[10px] font-extrabold rounded-lg flex items-center gap-1">
                                <ShieldAlert className="h-3.5 w-3.5" />
                                HOLDS DETECTED
                              </span>
                            )}

                            {!activePlan ? (
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleGenerateFulfillment(order, "single_source")}
                                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-all"
                                >
                                  Single Source
                                </button>
                                <button
                                  onClick={() => handleGenerateFulfillment(order, "nearest_split")}
                                  className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold rounded-lg transition-all flex items-center gap-1"
                                >
                                  <Split className="h-3.5 w-3.5" />
                                  Nearest Split
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold text-slate-500 bg-slate-150 px-2 py-1 rounded-lg">
                                  Plan: {activePlan.strategy.toUpperCase().replace("_", " ")}
                                </span>
                                {packages.filter(p => p.orderId === order.id).length === 0 ? (
                                  <button
                                    onClick={() => handleProcessPackages(order, activePlan)}
                                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-all"
                                    disabled={hasActiveHolds}
                                  >
                                    Execute Pick Pack Dispatch
                                  </button>
                                ) : (
                                  <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-1 rounded-lg font-bold">
                                    Dispatched Packing Lines
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Sourced logistics packages tracking */}
              <div className="bg-white border border-slate-200 rounded-3xl p-5 space-y-5">
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Physical Logistics Packages Pipeline</span>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {packages.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center col-span-2">No active logistics packages currently dispatched in transit.</p>
                  ) : (
                    packages.map((pkg) => (
                      <div key={pkg.id} className="p-4 border border-slate-150 rounded-2xl bg-slate-50/50 space-y-3 text-xs">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[9px] font-mono text-slate-400 block font-bold">{pkg.packageNumber}</span>
                            <span className="font-bold text-slate-700 mt-1 block">Order: #{pkg.orderNumber}</span>
                          </div>
                          <span className={`px-2 py-0.5 text-[8px] font-black rounded uppercase ${
                            pkg.status === "picking" ? "bg-amber-100 text-amber-700" : pkg.status === "shipped" ? "bg-blue-100 text-blue-800 animate-pulse" : "bg-emerald-100 text-emerald-800"
                          }`}>
                            {pkg.status}
                          </span>
                        </div>

                        <div className="text-[10px] text-slate-500 space-y-1">
                          <p><strong>Sourcing Facility:</strong> {pkg.warehouseName}</p>
                          <p><strong>Logistics Courier:</strong> {pkg.carrierName} ({pkg.trackingCode})</p>
                        </div>

                        {/* Manual courier status simulate */}
                        {pkg.status === "picking" && (
                          <button
                            onClick={() => handleCompleteShipmentPackage(pkg.id, "shipped")}
                            className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold rounded-lg transition-all"
                          >
                            Simulate Courier Handover (Ship parcel)
                          </button>
                        )}

                        {pkg.status === "shipped" && (
                          <button
                            onClick={() => handleCompleteShipmentPackage(pkg.id, "delivered")}
                            className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded-lg transition-all"
                          >
                            Mark Delivered with Receiver Handshake
                          </button>
                        )}

                        {pkg.status === "delivered" && (
                          <div className="bg-emerald-50 text-emerald-800 py-1 px-3 border border-emerald-100 rounded text-center text-[9px] font-bold">
                            ✔ Delivered & signed off.
                          </div>
                        )}

                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          )}

          {/* ========================================================
              TAB: TRANSACTIONAL OUTBOX DOMAIN EVENTS
              ======================================================== */}
          {activeTab === "outbox" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-black text-slate-800 tracking-tight">Transactional Outbox Domain Events</h3>
                <p className="text-xs text-slate-400">Review outbox logs dispatched following order commits to maintain eventual consistency across adjacent systems.</p>
              </div>

              <div className="bg-slate-900 border border-slate-950 rounded-3xl overflow-hidden shadow-xl text-slate-100 font-mono text-xs">
                <div className="bg-slate-950 px-5 py-3.5 border-b border-slate-900 flex justify-between items-center text-[10px] font-black tracking-wider uppercase text-slate-400">
                  <span>Outbox Queue Stream</span>
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 bg-emerald-400 rounded-full animate-ping" />
                    LIVE TELEMETRY MONITOR
                  </span>
                </div>

                <div className="divide-y divide-slate-800 max-h-[500px] overflow-y-auto">
                  {outbox.length === 0 ? (
                    <div className="p-8 text-center text-slate-500">
                      <span>No outbox events registered in this session. Initiate an order checkout transition to emit.</span>
                    </div>
                  ) : (
                    outbox.map((evt) => (
                      <div key={evt.id} className="p-4 space-y-2 hover:bg-slate-850/50 transition-all">
                        <div className="flex justify-between items-start text-[10px]">
                          <div>
                            <span className="text-indigo-400 font-bold block">{evt.eventType}</span>
                            <span className="text-slate-500 mt-1 block">ID: {evt.id} | {new Date(evt.createdAt).toLocaleTimeString()}</span>
                          </div>
                          <div className="text-right">
                            <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${
                              evt.status === "processed" 
                                ? "bg-emerald-950/50 text-emerald-400 border border-emerald-900" 
                                : "bg-amber-950/50 text-amber-400 border border-amber-900 animate-pulse"
                            }`}>
                              {evt.status}
                            </span>
                            {evt.processedAt && (
                              <span className="text-[8px] text-slate-500 block mt-1">Processed: {new Date(evt.processedAt).toLocaleTimeString()}</span>
                            )}
                          </div>
                        </div>

                        {/* Raw payload expander */}
                        <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800 text-[9px] text-slate-400 overflow-x-auto whitespace-pre-wrap">
                          {JSON.stringify(evt.payload, null, 2)}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          )}

          {/* ========================================================
              TAB: PERMISSION SECURITY MATRIX RBAC
              ======================================================== */}
          {activeTab === "permissions" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-black text-slate-800 tracking-tight">Security Permissions Control Matrix</h3>
                <p className="text-xs text-slate-400">Validate branch-locks, POS clearance, and checkout security rules depending on designated credentials.</p>
              </div>

              {/* RBAC Interactive Table */}
              <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-400 font-bold border-b border-slate-200">
                      <th className="p-4 uppercase text-[9px]">Operation Role Category</th>
                      <th className="p-4 text-center uppercase text-[9px]">Super Admin</th>
                      <th className="p-4 text-center uppercase text-[9px]">Sales Ops</th>
                      <th className="p-4 text-center uppercase text-[9px]">POS Cashier</th>
                      <th className="p-4 text-center uppercase text-[9px]">Cust Support</th>
                      <th className="p-4 text-center uppercase text-[9px]">End User</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    <tr>
                      <td className="p-4 font-bold text-slate-800">Wipe / Delete Orders permanently</td>
                      <td className="p-4 text-center text-emerald-600 font-extrabold">✅ YES</td>
                      <td className="p-4 text-center text-rose-500 font-extrabold">❌ NO</td>
                      <td className="p-4 text-center text-rose-500 font-extrabold">❌ NO</td>
                      <td className="p-4 text-center text-rose-500 font-extrabold">❌ NO</td>
                      <td className="p-4 text-center text-rose-500 font-extrabold">❌ NO</td>
                    </tr>
                    <tr>
                      <td className="p-4 font-bold text-slate-800">Confirm Order checkout receipt payment</td>
                      <td className="p-4 text-center text-emerald-600 font-extrabold">✅ YES</td>
                      <td className="p-4 text-center text-emerald-600 font-extrabold">✅ YES</td>
                      <td className="p-4 text-center text-emerald-600 font-extrabold">✅ YES</td>
                      <td className="p-4 text-center text-rose-500 font-extrabold">❌ NO</td>
                      <td className="p-4 text-center text-rose-500 font-extrabold">❌ NO</td>
                    </tr>
                    <tr>
                      <td className="p-4 font-bold text-slate-800">Apply / Release Compliance Holds</td>
                      <td className="p-4 text-center text-emerald-600 font-extrabold">✅ YES</td>
                      <td className="p-4 text-center text-emerald-600 font-extrabold">✅ YES</td>
                      <td className="p-4 text-center text-rose-500 font-extrabold">❌ NO</td>
                      <td className="p-4 text-center text-slate-400 font-medium">⚠️ VIEW</td>
                      <td className="p-4 text-center text-rose-500 font-extrabold">❌ NO</td>
                    </tr>
                    <tr>
                      <td className="p-4 font-bold text-slate-800">Authorize RMA Returns Claims</td>
                      <td className="p-4 text-center text-emerald-600 font-extrabold">✅ YES</td>
                      <td className="p-4 text-center text-emerald-600 font-extrabold">✅ YES</td>
                      <td className="p-4 text-center text-amber-600 font-extrabold">⚠️ CASHIER</td>
                      <td className="p-4 text-center text-emerald-600 font-extrabold">✅ YES</td>
                      <td className="p-4 text-center text-amber-500 font-extrabold">⚠️ REQ ONLY</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Practical Tester Box */}
              <div className="bg-amber-50/40 border border-amber-200 p-4.5 rounded-2xl text-xs space-y-2">
                <span className="font-bold text-amber-900 flex items-center gap-1.5">
                  <UserCheck className="h-4.5 w-4.5 text-amber-700" />
                  Interactive RBAC Simulation Guard
                </span>
                <p className="text-[10px] text-amber-950">
                  Switch the <strong className="text-amber-900">Permission Tester Role</strong> in the top header and attempt to click actions such as "Cancel / Delete Order" or "Wipe Order" in the state console to verify security rule locks.
                </p>
              </div>

            </div>
          )}

          {/* ========================================================
              TAB: CUSTOMER PROFILES LISTS
              ======================================================== */}
          {activeTab === "customers" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-base font-black text-slate-800 tracking-tight">VIP & B2B Customer Profiles Directory</h3>
                  <p className="text-xs text-slate-400">Audit company accounts, registered roles, credit lines, and corporate tax information details.</p>
                </div>
                <button
                  onClick={() => setShowAddUserModal(true)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-xs"
                >
                  <Plus className="h-4 w-4" />
                  Register Client profile
                </button>
              </div>

              {/* User Profiles Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {users.map((usr) => (
                  <div key={usr.id} className="bg-white border border-slate-200 rounded-2xl p-4.5 space-y-4 shadow-3xs hover:border-slate-300 transition-all text-xs">
                    <div className="flex items-center gap-3">
                      <img
                        src={usr.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120"}
                        alt={usr.name}
                        referrerPolicy="no-referrer"
                        className="h-11 w-11 rounded-full object-cover border border-slate-200"
                      />
                      <div>
                        <h4 className="font-bold text-slate-800">{usr.name}</h4>
                        <span className="text-[10px] text-slate-400 font-mono block mt-0.5">{usr.email}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-[10px]">
                      <div>
                        <span className="text-slate-400 block font-bold">Category Segment</span>
                        <span className={`font-black mt-0.5 block uppercase ${
                          usr.role === "Business User" ? "text-cyan-700" : "text-indigo-700"
                        }`}>{usr.role}</span>
                      </div>

                      {usr.creditLimit && (
                        <div className="text-right">
                          <span className="text-slate-400 block font-bold">Credit Limit</span>
                          <span className="font-black text-slate-700 mt-0.5 block font-mono">₹{usr.creditLimit.toLocaleString()}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

        </div>

      </div>

      {/* ========================================================
          MODAL: ADD ORDER DRAFT
          ======================================================== */}
      {showAddOrderModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-3xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <form onSubmit={handleCreateOrder} className="bg-white rounded-3xl border border-slate-200 max-w-md w-full shadow-2xl overflow-hidden text-xs">
            <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h3 className="font-black text-slate-900 text-sm">Initiate Checkout Order Draft</h3>
              <button type="button" onClick={() => setShowAddOrderModal(false)} className="p-1 hover:bg-slate-200 rounded-lg text-slate-400">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[450px] overflow-y-auto">
              <div>
                <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Customer / Client Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Chandra Trades"
                  value={newOrderCust}
                  onChange={(e) => setNewOrderCust(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-slate-50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Segment Workflow</label>
                  <select
                    value={newOrderType}
                    onChange={(e) => setNewOrderType(e.target.value as any)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-slate-50 text-slate-800 focus:outline-none"
                  >
                    <option value="B2C">B2C Retail</option>
                    <option value="B2B">B2B Trade</option>
                    <option value="POS">POS Cashier Register</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Product Lines</label>
                  <select
                    value={selectedProductSku}
                    onChange={(e) => setSelectedProductSku(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-slate-50 text-slate-800 focus:outline-none"
                  >
                    {products.length === 0 ? (
                      <option value="MOCK">Mock item Line</option>
                    ) : (
                      products.map(p => (
                        <option key={p.id} value={p.sku}>{p.name} (₹{p.price})</option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Quantity Requested</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={newOrderQty}
                    onChange={(e) => setNewOrderQty(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-800 bg-slate-50 focus:outline-none"
                  />
                </div>
                
                {newOrderType === "B2B" && (
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Credit Terms</label>
                    <select
                      value={newOrderCredit}
                      onChange={(e) => setNewOrderCredit(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-slate-50 text-slate-800 focus:outline-none"
                    >
                      <option value="Net 15">Net 15 Days</option>
                      <option value="Net 30">Net 30 Days</option>
                      <option value="Net 60">Net 60 Days</option>
                      <option value="COD">Cash on Delivery (COD)</option>
                    </select>
                  </div>
                )}
              </div>

              {newOrderType === "B2B" && (
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Purchase Order (PO) Ref</label>
                  <input
                    type="text"
                    placeholder="e.g. PO-77921-X"
                    value={newOrderPo}
                    onChange={(e) => setNewOrderPo(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none bg-slate-50"
                  />
                </div>
              )}

            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddOrderModal(false)}
                className="px-4 py-1.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all"
              >
                Create Draft Order
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================
          MODAL: ADD HOLD
          ======================================================== */}
      {showAddHoldModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-3xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <form onSubmit={handleApplyHold} className="bg-white rounded-3xl border border-slate-200 max-w-sm w-full shadow-2xl overflow-hidden text-xs">
            <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h3 className="font-black text-slate-900 text-sm">Apply Compliance Hold Lock</h3>
              <button type="button" onClick={() => setShowAddHoldModal(false)} className="p-1 hover:bg-slate-200 rounded-lg text-slate-400">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Hold Type Category</label>
                <select
                  value={holdType}
                  onChange={(e) => setHoldType(e.target.value as any)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-slate-50 text-slate-800 focus:outline-none font-bold"
                >
                  <option value="fraud_review">Fraud Review Control</option>
                  <option value="payment_verification">Payment Verification Lock</option>
                  <option value="compliance_hold">Regulatory Compliance Hold</option>
                  <option value="tax_review">Tax Audit Inspection</option>
                  <option value="manual_hold">Manual Ops Intercept</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Reason / Description Details</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Specify absolute reason for halting pipeline execution..."
                  value={holdReason}
                  onChange={(e) => setHoldReason(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none bg-slate-50"
                />
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddHoldModal(false)}
                className="px-4 py-1.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl transition-all"
              >
                Apply Lock Hold
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================
          MODAL: CREATE QUOTATION B2B
          ======================================================== */}
      {showAddQuoteModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-3xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <form onSubmit={handleCreateQuote} className="bg-white rounded-3xl border border-slate-200 max-w-sm w-full shadow-2xl overflow-hidden text-xs">
            <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h3 className="font-black text-slate-900 text-sm">Initiate Negotiated Quote</h3>
              <button type="button" onClick={() => setShowAddQuoteModal(false)} className="p-1 hover:bg-slate-200 rounded-lg text-slate-400">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Corporate Client Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Chandra Trades"
                  value={quoteCustomerName}
                  onChange={(e) => setQuoteCustomerName(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none bg-slate-50"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Contact Email</label>
                <input
                  type="email"
                  placeholder="ramesh@trades.in"
                  value={quoteCustomerEmail}
                  onChange={(e) => setQuoteCustomerEmail(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none bg-slate-50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Product SKU</label>
                  <select
                    value={quoteProductSku}
                    onChange={(e) => setQuoteProductSku(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-slate-50 text-slate-800 focus:outline-none"
                  >
                    {products.map(p => (
                      <option key={p.id} value={p.sku}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Offered Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={quoteOfferedPrice}
                    onChange={(e) => setQuoteOfferedPrice(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-800 bg-slate-50 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Bulk Volume Qty</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={quoteQty}
                    onChange={(e) => setQuoteQty(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-800 bg-slate-50 focus:outline-none"
                  />
                </div>
              </div>

            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddQuoteModal(false)}
                className="px-4 py-1.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl"
              >
                Generate Quote
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================
          MODAL: CREATE RMA CLAIM
          ======================================================== */}
      {showAddRMAModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-3xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <form onSubmit={handleCreateRMA} className="bg-white rounded-3xl border border-slate-200 max-w-sm w-full shadow-2xl overflow-hidden text-xs">
            <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h3 className="font-black text-slate-900 text-sm">Initiate Return RMA Authorization</h3>
              <button type="button" onClick={() => setShowAddRMAModal(false)} className="p-1 hover:bg-slate-200 rounded-lg text-slate-400">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Select Order ID</label>
                <select
                  value={rmaOrderId}
                  onChange={(e) => {
                    setRmaOrderId(e.target.value);
                    const match = orders.find(o => o.id === e.target.value);
                    if (match && products.length > 0) {
                      // pick sku
                      rmaSetSku("LAJO-RUN-PRO-RED-08");
                    }
                  }}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-slate-50 text-slate-800 focus:outline-none font-bold"
                >
                  {orders.map(o => (
                    <option key={o.id} value={o.id}>Order: #{o.id.slice(0, 8).toUpperCase()} ({o.customerName})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Item SKU Code</label>
                  <input
                    type="text"
                    required
                    value={rmaSku}
                    onChange={(e) => rmaSetSku(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-800 bg-slate-50 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Return Qty</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={rmaQty}
                    onChange={(e) => setRmaQty(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-800 bg-slate-50 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Claim Resolution</label>
                  <select
                    value={rmaPreference}
                    onChange={(e) => setRmaPreference(e.target.value as any)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-slate-50 text-slate-800 focus:outline-none"
                  >
                    <option value="refund">Refund Money</option>
                    <option value="store_credit">Store Credit</option>
                    <option value="replacement">Substitute Exchange</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Reason Code</label>
                  <select
                    value={rmaReason}
                    onChange={(e) => setRmaReason(e.target.value as any)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-slate-50 text-slate-800 focus:outline-none"
                  >
                    <option value="fitment_issue">Size / Fitment Issue</option>
                    <option value="performance_failure">Hardware Defect Failure</option>
                    <option value="shipping_error">Incorrect item Dispatched</option>
                    <option value="changed_mind">Client Changed Mind</option>
                  </select>
                </div>
              </div>

            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddRMAModal(false)}
                className="px-4 py-1.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl"
              >
                Submit RMA Claim
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================
          MODAL: ADD CUSTOMER PROFILE
          ======================================================== */}
      {showAddUserModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-3xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <form onSubmit={handleAddUser} className="bg-white rounded-3xl border border-slate-200 max-w-sm w-full shadow-2xl overflow-hidden text-xs">
            <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h3 className="font-black text-slate-900 text-sm">Register Customer Profile</h3>
              <button type="button" onClick={() => setShowAddUserModal(false)} className="p-1 hover:bg-slate-200 rounded-lg text-slate-400">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Corporate Client Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Chandra Trades"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none bg-slate-50"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Corporate Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="ramesh@chandratrade.in"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none bg-slate-50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Role Classification</label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value as any)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-slate-50 text-slate-800 focus:outline-none"
                  >
                    <option value="Customer">VIP Retail Customer (B2C)</option>
                    <option value="Business User">Business Wholesale Account (B2B)</option>
                    <option value="Vendor">Supplier Merchant (B2B)</option>
                  </select>
                </div>

                {newUserRole === "Business User" && (
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block uppercase mb-1">Company Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Chandra Group"
                      value={newUserCompany}
                      onChange={(e) => setNewUserCompany(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none bg-slate-50"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddUserModal(false)}
                className="px-4 py-1.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl"
              >
                Register Profile
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
