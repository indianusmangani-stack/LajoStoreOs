/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Boxes,
  Users,
  AlertTriangle,
  Award,
  Layers,
  ArrowUpRight,
  Shield,
  Building2,
  MapPin,
  Heart,
  Wallet,
  Plus,
  Minus,
  CheckCircle,
  Truck,
  Megaphone,
  User,
  Settings,
  Activity,
  ChevronRight,
  Sparkles,
  FileText,
  FileSpreadsheet,
  Store,
  Clock,
  Briefcase,
  Layers3,
  Undo2,
  CreditCard,
} from "lucide-react";
import { AnalyticsReport, Product, DemoUser, DemoOrder } from "../types/store";
import { getProductPriceForUser } from "../utils/pricing";

interface DashboardStatsProps {
  analytics: AnalyticsReport;
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  users: DemoUser[];
  setUsers: React.Dispatch<React.SetStateAction<DemoUser[]>>;
  orders: DemoOrder[];
  setOrders: React.Dispatch<React.SetStateAction<DemoOrder[]>>;
  categoriesCount: number;
  brandsCount: number;
}

export default function DashboardStats({
  analytics,
  products,
  setProducts,
  users,
  setUsers,
  orders,
  setOrders,
  categoriesCount,
  brandsCount,
}: DashboardStatsProps) {
  // Simulator active user state
  const [selectedSimUser, setSelectedSimUser] = useState<DemoUser>(() => {
    return users.find((u) => u.accountType === "B2B") || users[0];
  });

  // Active dashboard view selection
  const [activeDashboardTab, setActiveDashboardTab] = useState<
    "customer" | "business" | "admin" | "seller" | "delivery" | "marketing"
  >("business");

  // Local helper states for interactivity
  const [newWishItem, setNewWishItem] = useState("");
  const [newBranchName, setNewBranchName] = useState("");
  const [newBranchAddr, setNewBranchAddr] = useState("");
  const [bulkQuantities, setBulkQuantities] = useState<{ [sku: string]: number }>({});
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // SLA editing inside Seller Dashboard
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editPriceRetail, setEditPriceRetail] = useState(0);
  const [editPriceWholesale, setEditPriceWholesale] = useState(0);

  // Marketing states
  const [pointsMultiplier, setPointsMultiplier] = useState("1.0x");
  const [activePromoCode, setActivePromoCode] = useState("");

  const COLORS = ["#4f46e5", "#06b6d4", "#f43f5e", "#10b981", "#f59e0b"];
  const STATUS_COLORS = {
    Delivered: "#10b981",
    Processing: "#3b82f6",
    Shipped: "#f59e0b",
    Pending: "#94a3b8",
  };

  // Helper to trigger interactive notifications
  const triggerToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => {
      setSuccessToast(null);
    }, 4000);
  };

  // Sync state if simulated user was changed or updated in user lists
  const currentSimUser = useMemo(() => {
    const fresh = users.find((u) => u.id === selectedSimUser.id);
    return fresh || selectedSimUser;
  }, [users, selectedSimUser]);

  // Handle simulation user selection change
  const handleSimUserChange = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (user) {
      setSelectedSimUser(user);
      // Auto-set matching dashboard to make it intuitive
      if (user.accountType === "B2B") {
        setActiveDashboardTab("business");
      } else if (user.role === "Delivery Partner") {
        setActiveDashboardTab("delivery");
      } else if (user.role === "Marketing Partner") {
        setActiveDashboardTab("marketing");
      } else if (user.role === "Staff User") {
        setActiveDashboardTab("seller");
      } else {
        setActiveDashboardTab("customer");
      }
      triggerToast(`Account Simulator switched to: ${user.name} (${user.accountType || "B2C"})`);
    }
  };

  // 1. Wishlist Interactive Action: Purchase item from wishlist
  const handleBuyWishlistItem = (itemName: string) => {
    const product = products.find((p) => p.name === itemName || p.name.includes(itemName));
    const targetPrice = product ? getProductPriceForUser(product, currentSimUser).price : 500;

    if (currentSimUser.walletBalance !== undefined && currentSimUser.walletBalance < targetPrice) {
      triggerToast(`❌ Purchase failed: Insufficient wallet balance for ${itemName}. Please top up.`);
      return;
    }

    // Deduct Wallet
    setUsers(
      users.map((u) => {
        if (u.id === currentSimUser.id) {
          return {
            ...u,
            walletBalance: (u.walletBalance || 0) - targetPrice,
            rewardsPoints: (u.rewardsPoints || 0) + Math.floor(targetPrice * 0.1),
            wishlist: (u.wishlist || []).filter((item) => item !== itemName),
          };
        }
        return u;
      })
    );

    // Create Order
    const orderId = `B2C-WS-${Math.floor(Math.random() * 9000 + 1000)}`;
    const newOrder: DemoOrder = {
      id: orderId,
      customerName: currentSimUser.name,
      customerEmail: currentSimUser.email,
      total: targetPrice,
      itemsCount: 1,
      date: new Date().toISOString(),
      status: "Processing",
      paymentStatus: "Paid",
      type: "Sales",
      orderType: "B2C",
      items: [{ name: itemName, qty: 1, price: targetPrice }],
    };
    setOrders([newOrder, ...orders]);
    triggerToast(`🎉 Wishlist purchase success! Order ${orderId} generated. Earned ${Math.floor(targetPrice * 0.1)} rewards.`);
  };

  // Add Item to Wishlist
  const handleAddWishlistItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWishItem.trim()) return;
    setUsers(
      users.map((u) => {
        if (u.id === currentSimUser.id) {
          const currentWishlist = u.wishlist || [];
          if (currentWishlist.includes(newWishItem.trim())) return u;
          return {
            ...u,
            wishlist: [...currentWishlist, newWishItem.trim()],
          };
        }
        return u;
      })
    );
    setNewWishItem("");
    triggerToast(`Added "${newWishItem}" to your personal wishlist.`);
  };

  // B2C Wallet Top-Up
  const handleB2CWalletTopUp = () => {
    setUsers(
      users.map((u) => {
        if (u.id === currentSimUser.id) {
          return {
            ...u,
            walletBalance: (u.walletBalance || 0) + 1000,
          };
        }
        return u;
      })
    );
    triggerToast("Topped up simulated personal B2C wallet with ₹1,000.");
  };

  // B2B Wallet Top-Up
  const handleB2BWalletTopUp = () => {
    setUsers(
      users.map((u) => {
        if (u.id === currentSimUser.id) {
          return {
            ...u,
            walletBalance: (u.walletBalance || 0) + 10000,
          };
        }
        return u;
      })
    );
    triggerToast("Topped up simulated corporate B2B wallet with ₹10,000.");
  };

  // 2. B2B Interactive Action: Add Branch
  const handleAddBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBranchName.trim() || !newBranchAddr.trim()) return;

    setUsers(
      users.map((u) => {
        if (u.id === currentSimUser.id) {
          const existingBranches = u.branches || [];
          return {
            ...u,
            branches: [
              ...existingBranches,
              {
                id: `br_${Date.now()}`,
                name: newBranchName,
                address: newBranchAddr,
              },
            ],
          };
        }
        return u;
      })
    );
    setNewBranchName("");
    setNewBranchAddr("");
    triggerToast("Successfully registered new corporate branch office.");
  };

  // B2B Quick Bulk Order Purchase
  const handlePlaceBulkOrder = () => {
    const selectedSkus = Object.keys(bulkQuantities).filter((sku) => bulkQuantities[sku] > 0);
    if (selectedSkus.length === 0) {
      triggerToast("❌ Bulk order failed: No items or quantities specified.");
      return;
    }

    let grandTotal = 0;
    const orderItems: { name: string; qty: number; price: number }[] = [];

    selectedSkus.forEach((sku) => {
      const prod = products.find((p) => p.sku === sku);
      if (prod) {
        const qty = bulkQuantities[sku];
        const computed = getProductPriceForUser(prod, currentSimUser);
        const itemCost = computed.price * qty;
        grandTotal += itemCost;
        orderItems.push({
          name: prod.name,
          qty,
          price: computed.price,
        });
      }
    });

    // Tax computation (18% standard GST)
    const gstTotal = Math.floor(grandTotal * 0.18);
    const invoiceTotal = grandTotal + gstTotal;

    // Credit limits checks
    const creditAvailable = (currentSimUser.creditLimit || 0);
    const walletBalance = (currentSimUser.walletBalance || 0);

    if (invoiceTotal > creditAvailable + walletBalance) {
      triggerToast(`❌ Bulk order rejected: Invoice total (₹${invoiceTotal.toLocaleString()}) exceeds combined Credit Limit + Wallet balance.`);
      return;
    }

    // Allocate payment: prefer wallet, rest goes to credit limit
    let creditImpact = 0;
    let newWalletBal = walletBalance;

    if (invoiceTotal <= walletBalance) {
      newWalletBal -= invoiceTotal;
    } else {
      newWalletBal = 0;
      creditImpact = invoiceTotal - walletBalance;
    }

    // Deduct
    setUsers(
      users.map((u) => {
        if (u.id === currentSimUser.id) {
          return {
            ...u,
            walletBalance: newWalletBal,
            creditLimit: creditAvailable - creditImpact,
          };
        }
        return u;
      })
    );

    // Create Order
    const orderId = `B2B-PO-${Math.floor(Math.random() * 9000 + 1000)}`;
    const newOrder: DemoOrder = {
      id: orderId,
      customerName: currentSimUser.companyName || currentSimUser.name,
      customerEmail: currentSimUser.email,
      total: invoiceTotal,
      itemsCount: orderItems.length,
      date: new Date().toISOString(),
      status: "Order Confirmation",
      paymentStatus: creditImpact > 0 ? "Unpaid" : "Paid",
      type: "Purchase",
      orderType: "B2B",
      poNumber: `PO-OS-${Math.floor(1000 + Math.random() * 9000)}`,
      creditTerms: currentSimUser.paymentTerms || "Net 30",
      items: orderItems,
    };

    setOrders([newOrder, ...orders]);
    setBulkQuantities({});
    triggerToast(`💼 B2B Purchase Order ${orderId} placed! Invoice: ₹${invoiceTotal.toLocaleString("en-IN")} (incl. 18% GST).`);
  };

  const handleUpdateBulkQty = (sku: string, value: number) => {
    setBulkQuantities((prev) => ({
      ...prev,
      [sku]: Math.max(0, value),
    }));
  };

  // 3. Seller Dashboard Price List updates
  const handleSaveProductPrices = (prodId: string) => {
    setProducts(
      products.map((p) => {
        if (p.id === prodId) {
          return {
            ...p,
            price: Number(editPriceRetail),
            wholesalePrice: Number(editPriceWholesale),
          };
        }
        return p;
      })
    );
    setEditingProductId(null);
    triggerToast("Updated product Retail and B2B Wholesale prices in master catalog.");
  };

  const startEditingPrices = (prod: Product) => {
    setEditingProductId(prod.id);
    setEditPriceRetail(prod.price);
    setEditPriceWholesale(prod.wholesalePrice || Math.floor(prod.price * 0.75));
  };

  // Filters for orders specific to the simulated user
  const userSpecificOrders = useMemo(() => {
    return orders.filter(
      (o) =>
        o.customerEmail === currentSimUser.email ||
        o.customerName === currentSimUser.name ||
        o.customerName === currentSimUser.companyName
    );
  }, [orders, currentSimUser]);

  // Analytics B2B vs B2C breakdown
  const b2bRevenueTotal = useMemo(() => {
    return orders
      .filter((o) => (o.orderType === "B2B" || o.id.startsWith("B2B") || o.customerName.includes("Global")) && o.status !== "Cancelled")
      .reduce((acc, curr) => acc + curr.total, 0);
  }, [orders]);

  const b2cRevenueTotal = useMemo(() => {
    return orders
      .filter((o) => (o.orderType === "B2C" || o.id.startsWith("B2C") || o.customerName === "Aman Sharma") && o.status !== "Cancelled")
      .reduce((acc, curr) => acc + curr.total, 0);
  }, [orders]);

  const b2bOrderCount = orders.filter((o) => o.orderType === "B2B" || o.id.startsWith("B2B")).length;
  const b2cOrderCount = orders.filter((o) => o.orderType === "B2C" || o.id.startsWith("B2C")).length;

  return (
    <div id="lajo-multi-dashboard" className="space-y-6">
      {/* Toast Alert */}
      {successToast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 border border-indigo-500 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 animate-slideIn">
          <Sparkles className="h-5 w-5 text-indigo-400 shrink-0" />
          <span className="text-xs font-bold">{successToast}</span>
        </div>
      )}

      {/* DYNAMIC ACCOUNT SIMULATOR PANEL */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 text-white shadow-lg space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-500/20 text-indigo-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-500/30">
              <Shield className="h-3.5 w-3.5" />
              Store OS Simulation Engine
            </div>
            <h2 className="text-lg font-black tracking-tight mt-1">🎭 Dynamic Account & Pricing Simulator</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Switch profiles to see immediate changes in Catalog Pricing, Workflows, Dashboards, and Team Permissions.
            </p>
          </div>

          <div className="w-full md:w-auto flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 whitespace-nowrap hidden sm:inline">Active User:</span>
            <select
              id="simulated-profile-selector"
              value={currentSimUser.id}
              onChange={(e) => handleSimUserChange(e.target.value)}
              className="w-full md:w-auto px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700/80 border border-slate-700 rounded-xl text-xs font-black text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} — {u.role} ({u.accountType || "B2C"})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Selected User Account Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-slate-800">
          <div className="bg-slate-950/50 p-3.5 rounded-2xl border border-slate-800/80">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Fulfillment Profile</span>
            <div className="flex items-center gap-2 mt-1.5">
              <img src={currentSimUser.avatar} alt={currentSimUser.name} className="h-7 w-7 rounded-lg object-cover border border-slate-700" />
              <div>
                <span className="text-xs font-extrabold block text-slate-100">{currentSimUser.name}</span>
                <span className="text-[10px] text-slate-400 font-mono">{currentSimUser.email}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-950/50 p-3.5 rounded-2xl border border-slate-800/80">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Account Classification</span>
            <div className="mt-1.5 flex items-center gap-1.5">
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                  currentSimUser.accountType === "B2B"
                    ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                    : "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                }`}
              >
                {currentSimUser.accountType || "B2C"} Account
              </span>
              <span className="text-[11px] text-slate-300 font-bold">{currentSimUser.role}</span>
            </div>
          </div>

          <div className="bg-slate-950/50 p-3.5 rounded-2xl border border-slate-800/80">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Pricing List Authority</span>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="text-xs font-black text-indigo-400 flex items-center gap-1">
                <Layers className="h-3.5 w-3.5" />
                {currentSimUser.priceListType || "Retail"} Price
              </span>
              {currentSimUser.accountType === "B2B" ? (
                <span className="text-[9px] bg-slate-800 px-2 py-0.5 rounded text-emerald-400 font-extrabold uppercase">
                  Contract Lock
                </span>
              ) : (
                <span className="text-[9px] bg-slate-800 px-2 py-0.5 rounded text-amber-400 font-extrabold uppercase">
                  Standard Tariffs
                </span>
              )}
            </div>
          </div>

          <div className="bg-slate-950/50 p-3.5 rounded-2xl border border-slate-800/80">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Financial Standings</span>
            <div className="mt-1 flex flex-col justify-center">
              <span className="text-xs font-black text-slate-100 flex items-center gap-1">
                <Wallet className="h-3.5 w-3.5 text-slate-400" />
                Wallet: ₹{(currentSimUser.walletBalance || 0).toLocaleString()}
              </span>
              {currentSimUser.accountType === "B2B" && (
                <span className="text-[10px] font-bold text-cyan-400 flex items-center gap-1 mt-0.5">
                  <CreditCard className="h-3.5 w-3.5" />
                  Credit Limit: ₹{(currentSimUser.creditLimit || 0).toLocaleString()}
                </span>
              )}
              {currentSimUser.accountType === "B2C" && currentSimUser.rewardsPoints !== undefined && (
                <span className="text-[10px] font-bold text-amber-400 flex items-center gap-1 mt-0.5">
                  <Award className="h-3.5 w-3.5" />
                  Rewards: {currentSimUser.rewardsPoints} pts
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* DASHBOARD TAB SELECTOR */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-2 flex flex-wrap gap-1.5 overflow-x-auto">
        <button
          onClick={() => setActiveDashboardTab("customer")}
          className={`flex-1 min-w-[120px] py-2 px-3 text-xs font-bold rounded-xl border transition-all flex items-center justify-center gap-2 ${
            activeDashboardTab === "customer"
              ? "bg-rose-50 text-rose-700 border-rose-200"
              : "bg-transparent text-slate-500 hover:text-slate-800 border-transparent hover:bg-slate-50"
          }`}
        >
          <ShoppingCart className="h-4 w-4 shrink-0" />
          Customer (B2C)
        </button>

        <button
          onClick={() => setActiveDashboardTab("business")}
          className={`flex-1 min-w-[120px] py-2 px-3 text-xs font-bold rounded-xl border transition-all flex items-center justify-center gap-2 ${
            activeDashboardTab === "business"
              ? "bg-cyan-50 text-cyan-700 border-cyan-200"
              : "bg-transparent text-slate-500 hover:text-slate-800 border-transparent hover:bg-slate-50"
          }`}
        >
          <Building2 className="h-4 w-4 shrink-0" />
          Business (B2B)
        </button>

        <button
          onClick={() => setActiveDashboardTab("admin")}
          className={`flex-1 min-w-[120px] py-2 px-3 text-xs font-bold rounded-xl border transition-all flex items-center justify-center gap-2 ${
            activeDashboardTab === "admin"
              ? "bg-indigo-50 text-indigo-700 border-indigo-200"
              : "bg-transparent text-slate-500 hover:text-slate-800 border-transparent hover:bg-slate-50"
          }`}
        >
          <Shield className="h-4 w-4 shrink-0" />
          Admin Ops
        </button>

        <button
          onClick={() => setActiveDashboardTab("seller")}
          className={`flex-1 min-w-[120px] py-2 px-3 text-xs font-bold rounded-xl border transition-all flex items-center justify-center gap-2 ${
            activeDashboardTab === "seller"
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-transparent text-slate-500 hover:text-slate-800 border-transparent hover:bg-slate-50"
          }`}
        >
          <Store className="h-4 w-4 shrink-0" />
          Seller pricing
        </button>

        <button
          onClick={() => setActiveDashboardTab("delivery")}
          className={`flex-1 min-w-[120px] py-2 px-3 text-xs font-bold rounded-xl border transition-all flex items-center justify-center gap-2 ${
            activeDashboardTab === "delivery"
              ? "bg-amber-50 text-amber-700 border-amber-200"
              : "bg-transparent text-slate-500 hover:text-slate-800 border-transparent hover:bg-slate-50"
          }`}
        >
          <Truck className="h-4 w-4 shrink-0" />
          Delivery Logs
        </button>

        <button
          onClick={() => setActiveDashboardTab("marketing")}
          className={`flex-1 min-w-[120px] py-2 px-3 text-xs font-bold rounded-xl border transition-all flex items-center justify-center gap-2 ${
            activeDashboardTab === "marketing"
              ? "bg-purple-50 text-purple-700 border-purple-200"
              : "bg-transparent text-slate-500 hover:text-slate-800 border-transparent hover:bg-slate-50"
          }`}
        >
          <Megaphone className="h-4 w-4 shrink-0" />
          Marketing OS
        </button>
      </div>

      {/* ========================================================
          1. CUSTOMER DASHBOARD (B2C INDIVIDUALS)
          ======================================================== */}
      {activeDashboardTab === "customer" && (
        <div className="space-y-6 animate-fadeIn">
          {currentSimUser.accountType !== "B2C" && (
            <div className="bg-amber-50 border border-amber-150 p-3.5 rounded-xl text-xs text-amber-800 flex items-center gap-2 font-semibold">
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
              <span>Warning: The simulated user is NOT a standard B2C Customer. Switch simulator profile to "Aman Sharma" for accurate B2C representation!</span>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div>
              <h3 className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
                <User className="h-5 w-5 text-rose-500" />
                Individual Shopping Terminal ({currentSimUser.name})
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Your B2C customer portal with home deliveries, localized wallet, digital rewards and active wishlists.
              </p>
            </div>

            {/* B2C Widgets */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Wallet and Rewards Balance */}
              <div className="bg-slate-50/70 border border-slate-150 rounded-2xl p-5 space-y-4">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                  <Wallet className="h-4 w-4 text-indigo-500" />
                  B2C Wallet & Loyalty Balance
                </h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center bg-white border border-slate-200 p-3.5 rounded-xl shadow-3xs">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block">WALLET NET VALUE</span>
                      <span className="text-lg font-black text-slate-800">₹{(currentSimUser.walletBalance || 0).toLocaleString()}</span>
                    </div>
                    <button
                      onClick={handleB2CWalletTopUp}
                      className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-100 text-[10px] font-bold rounded-lg transition-colors"
                    >
                      + Top Up
                    </button>
                  </div>

                  <div className="flex justify-between items-center bg-white border border-slate-200 p-3.5 rounded-xl shadow-3xs">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block">LOYALTY REWARDS</span>
                      <span className="text-lg font-black text-amber-600 flex items-center gap-1">
                        <Award className="h-5 w-5" />
                        {currentSimUser.rewardsPoints || 0} Points
                      </span>
                    </div>
                    <span className="text-[9px] bg-amber-50 text-amber-600 font-black uppercase px-2 py-0.5 rounded">
                      Gold Member
                    </span>
                  </div>
                </div>
              </div>

              {/* Wishlist management */}
              <div className="bg-slate-50/70 border border-slate-150 rounded-2xl p-5 space-y-4">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                  <Heart className="h-4 w-4 text-rose-500" />
                  Personal Wishlist
                </h4>

                <form onSubmit={handleAddWishlistItem} className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Add to wishlist..."
                    value={newWishItem}
                    onChange={(e) => setNewWishItem(e.target.value)}
                    className="flex-1 px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-rose-500 text-slate-800"
                  />
                  <button
                    type="submit"
                    className="px-3 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-black"
                  >
                    +
                  </button>
                </form>

                <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                  {(!currentSimUser.wishlist || currentSimUser.wishlist.length === 0) ? (
                    <div className="text-center p-6 text-slate-400 text-[10px] bg-white border rounded-xl border-dashed">
                      Wishlist is empty.
                    </div>
                  ) : (
                    currentSimUser.wishlist.map((item) => (
                      <div
                        key={item}
                        className="bg-white border border-slate-200 p-2 rounded-xl flex items-center justify-between text-xs"
                      >
                        <span className="font-semibold text-slate-700 truncate">{item}</span>
                        <button
                          onClick={() => handleBuyWishlistItem(item)}
                          className="px-2.5 py-1 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-100 text-[10px] font-bold rounded-lg transition-colors flex items-center gap-1 shrink-0"
                        >
                          Buy with Wallet
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Delivery Addresses */}
              <div className="bg-slate-50/70 border border-slate-150 rounded-2xl p-5 space-y-4">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-emerald-500" />
                  Primary Home Delivery Address
                </h4>
                <div className="bg-white border border-slate-200 p-3.5 rounded-xl shadow-3xs flex gap-2.5 items-start">
                  <MapPin className="h-5 w-5 text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-bold uppercase">
                      Home (Default)
                    </span>
                    <p className="text-xs font-semibold text-slate-700 mt-1.5 leading-relaxed">
                      {currentSimUser.personalAddress || "No address configured. Please update profile."}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* User's Order History */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest block">Your Recent Personal Order Logs</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-150">
                    <th className="p-3">ID Reference</th>
                    <th className="p-3">Order Date</th>
                    <th className="p-3">Invoice Amount</th>
                    <th className="p-3 text-center">Fulfillment Status</th>
                    <th className="p-3 text-center">Payment Status</th>
                    <th className="p-3">Items Logged</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {userSpecificOrders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400">
                        No personal orders found for this simulated user. Purchase an item in the wishlist to trigger!
                      </td>
                    </tr>
                  ) : (
                    userSpecificOrders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-slate-50/50">
                        <td className="p-3 font-bold font-mono text-indigo-600">{ord.id}</td>
                        <td className="p-3 font-mono text-slate-500">
                          {new Date(ord.date).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                        <td className="p-3 font-bold text-slate-900 font-mono">₹{ord.total.toLocaleString("en-IN")}</td>
                        <td className="p-3 text-center">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 border text-[10px] font-bold">
                            {ord.status}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              ord.paymentStatus === "Paid"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                : "bg-rose-50 text-rose-700 border border-rose-100"
                            }`}
                          >
                            {ord.paymentStatus}
                          </span>
                        </td>
                        <td className="p-3 text-slate-500 italic max-w-[200px] truncate">
                          {ord.items ? ord.items.map((it) => `${it.name} (x${it.qty})`).join(", ") : "Unified Staples Pack"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          2. BUSINESS DASHBOARD (B2B CORPORATE WHOLESALERS)
          ======================================================== */}
      {activeDashboardTab === "business" && (
        <div className="space-y-6 animate-fadeIn">
          {currentSimUser.accountType !== "B2B" && (
            <div className="bg-amber-50 border border-amber-150 p-3.5 rounded-xl text-xs text-amber-800 flex items-center gap-2 font-semibold">
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
              <span>Warning: The simulated user is NOT a B2B Business Account. Switch profile to "Global Trade Inc. (Rajiv)" to utilize corporate features!</span>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex justify-between items-start flex-wrap gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-cyan-600" />
                  {currentSimUser.companyName || "Corporate Trade Client Terminal"}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  B2B Corporate Account Suite. Features credit line limits, GSTIN loggers, branch/team permissions directories, and direct contract pricing sheets.
                </p>
              </div>

              <div className="flex gap-2">
                <span className="p-2 bg-cyan-50 border border-cyan-100 rounded-xl text-[11px] font-black text-cyan-800 font-mono">
                  GSTIN: {currentSimUser.gstin || "N/A"}
                </span>
                <span className="p-2 bg-slate-150 rounded-xl text-[11px] font-bold text-slate-600">
                  Terms: {currentSimUser.paymentTerms || "Net 30"}
                </span>
              </div>
            </div>

            {/* B2B Mini Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-slate-50/70 border border-slate-150 rounded-2xl p-4">
                <span className="text-[10px] font-bold text-slate-400 block uppercase">CORPORATE WALLET</span>
                <div className="flex justify-between items-center mt-1.5">
                  <span className="text-base font-black text-slate-800">₹{(currentSimUser.walletBalance || 0).toLocaleString()}</span>
                  <button
                    onClick={handleB2BWalletTopUp}
                    className="text-[9px] bg-cyan-50 hover:bg-cyan-600 text-cyan-700 hover:text-white border border-cyan-100 px-2 py-0.5 rounded font-bold transition-all"
                  >
                    + Top up
                  </button>
                </div>
              </div>

              <div className="bg-slate-50/70 border border-slate-150 rounded-2xl p-4">
                <span className="text-[10px] font-bold text-slate-400 block uppercase">AVAILABLE B2B CREDIT</span>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="text-base font-black text-cyan-700">₹{(currentSimUser.creditLimit || 0).toLocaleString()}</span>
                  <span className="text-[9px] font-bold bg-cyan-100 text-cyan-800 px-1.5 py-0.5 rounded">
                    Limit: 1.5L
                  </span>
                </div>
              </div>

              <div className="bg-slate-50/70 border border-slate-150 rounded-2xl p-4">
                <span className="text-[10px] font-bold text-slate-400 block uppercase">REGISTERED BRANCHES</span>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="text-base font-black text-slate-800">{(currentSimUser.branches || []).length} active</span>
                  <span className="text-[10px] text-slate-400 font-bold">Pan-India OS</span>
                </div>
              </div>

              <div className="bg-slate-50/70 border border-slate-150 rounded-2xl p-4">
                <span className="text-[10px] font-bold text-slate-400 block uppercase">AUTHORIZED TEAM</span>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="text-base font-black text-slate-800">{(currentSimUser.businessUsers || []).length} Users</span>
                  <span className="text-[9px] text-indigo-600 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded font-black uppercase">
                    RBAC Active
                  </span>
                </div>
              </div>
            </div>

            {/* B2B Layout split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4">
              {/* Left Side: Branch Offices & Authorized Users */}
              <div className="lg:col-span-5 space-y-6">
                {/* Branch Directory */}
                <div className="bg-slate-50/40 border border-slate-150 rounded-2xl p-4 space-y-3">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest flex items-center gap-1">
                    <Building2 className="h-4 w-4 text-cyan-500" />
                    B2B Branch Offices Registry
                  </h4>

                  <form onSubmit={handleAddBranch} className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Branch Name (e.g. Surat HQ)"
                        value={newBranchName}
                        onChange={(e) => setNewBranchName(e.target.value)}
                        className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 text-slate-800"
                      />
                      <input
                        type="text"
                        placeholder="Address location..."
                        value={newBranchAddr}
                        onChange={(e) => setNewBranchAddr(e.target.value)}
                        className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 text-slate-800"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-bold transition-all"
                    >
                      + Register Branch Address
                    </button>
                  </form>

                  <div className="space-y-2 max-h-[160px] overflow-y-auto">
                    {(!currentSimUser.branches || currentSimUser.branches.length === 0) ? (
                      <div className="text-center p-4 text-[10px] text-slate-400 bg-white rounded-xl border border-dashed">No branches registered.</div>
                    ) : (
                      currentSimUser.branches.map((br) => (
                        <div key={br.id} className="bg-white border border-slate-200 p-2.5 rounded-xl text-xs shadow-3xs">
                          <span className="font-extrabold text-slate-800 block">{br.name}</span>
                          <span className="text-[10px] text-slate-500 font-mono block mt-0.5">{br.address}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Team & RBAC Directory */}
                <div className="bg-slate-50/40 border border-slate-150 rounded-2xl p-4 space-y-3">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                    <Shield className="h-4 w-4 text-indigo-500" />
                    Team & RBAC Permissions Directory
                  </h4>

                  <div className="space-y-2">
                    {(!currentSimUser.businessUsers || currentSimUser.businessUsers.length === 0) ? (
                      <div className="text-center p-4 text-[10px] text-slate-400 bg-white rounded-xl border border-dashed">No team members registered.</div>
                    ) : (
                      currentSimUser.businessUsers.map((bUser) => {
                        let permissions = "Draft POs";
                        if (bUser.role === "Owner") permissions = "All Privileges, Approve credit lines";
                        else if (bUser.role === "Manager") permissions = "Draft and Dispatch POs, Manage Branches";
                        else if (bUser.role === "Accountant") permissions = "Settle Invoices, Tax Audits";

                        return (
                          <div key={bUser.id} className="bg-white border border-slate-200 p-3 rounded-xl shadow-3xs flex justify-between items-start">
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-slate-800 text-xs">{bUser.name}</span>
                                <span className="px-1.5 py-0.5 bg-slate-100 border text-[9px] font-extrabold rounded-md text-slate-500">
                                  {bUser.role}
                                </span>
                              </div>
                              <span className="text-[9px] text-slate-400 font-mono block mt-0.5">{bUser.email}</span>
                              <span className="text-[10px] text-indigo-600 font-semibold block mt-1.5">
                                🔑 Scope: {permissions}
                              </span>
                            </div>
                            <span className="text-[9px] bg-emerald-50 text-emerald-700 font-extrabold uppercase px-1.5 py-0.5 rounded">
                              Authorized
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              {/* Right Side: Bulk Quick-Ordering Pad & Live Contract Pricing Sheet */}
              <div className="lg:col-span-7 space-y-6">
                {/* Contract Price List Sheet */}
                <div className="bg-slate-50/40 border border-slate-150 rounded-2xl p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                      <Layers className="h-4 w-4 text-cyan-500" />
                      Dynamic B2B Contract Price list
                    </h4>
                    <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-700 text-[10px] font-black rounded uppercase">
                      NO Catalog Duplication
                    </span>
                  </div>

                  <div className="overflow-x-auto max-h-[220px] border border-slate-150 rounded-xl bg-white shadow-3xs">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 text-[10px] font-bold text-slate-500 border-b border-slate-150">
                          <th className="p-2 pl-3">Item Details</th>
                          <th className="p-2 text-right">B2C Retail</th>
                          <th className="p-2 text-right">B2B Special</th>
                          <th className="p-2 text-right">Contract Pricing Type</th>
                          <th className="p-2 text-right pr-3">Contract Qty</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {products.slice(0, 5).map((p) => {
                          const computed = getProductPriceForUser(p, currentSimUser);
                          return (
                            <tr key={p.id} className="hover:bg-slate-50/50">
                              <td className="p-2 pl-3">
                                <span className="font-bold text-slate-800 block truncate max-w-[150px]">{p.name}</span>
                                <span className="text-[9px] text-slate-400 font-mono block">SKU: {p.sku}</span>
                              </td>
                              <td className="p-2 text-right text-slate-400 line-through">₹{p.price}</td>
                              <td className="p-2 text-right font-extrabold text-cyan-700 font-mono">₹{computed.price}</td>
                              <td className="p-2 text-right">
                                <span className="px-1.5 py-0.5 bg-cyan-50 text-cyan-700 border border-cyan-100 text-[9px] font-bold rounded">
                                  {computed.type}
                                </span>
                              </td>
                              <td className="p-2 text-right pr-3">
                                <input
                                  type="number"
                                  min="0"
                                  value={bulkQuantities[p.sku] || ""}
                                  onChange={(e) => handleUpdateBulkQty(p.sku, parseInt(e.target.value) || 0)}
                                  placeholder="0"
                                  className="w-12 px-1 py-0.5 border border-slate-200 rounded text-center text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Bulk Order placement trigger */}
                  <div className="bg-white border border-slate-200 rounded-xl p-3 flex justify-between items-center shadow-3xs">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block uppercase">Est Invoice Amount</span>
                      <span className="text-sm font-black text-slate-800">
                        ₹
                        {Object.keys(bulkQuantities)
                          .reduce((acc, sku) => {
                            const prod = products.find((p) => p.sku === sku);
                            if (prod) {
                              const qty = bulkQuantities[sku];
                              const computed = getProductPriceForUser(prod, currentSimUser);
                              return acc + computed.price * qty;
                            }
                            return acc;
                          }, 0)
                          .toLocaleString()}
                      </span>
                    </div>
                    <button
                      onClick={handlePlaceBulkOrder}
                      className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
                    >
                      Issue B2B Purchase Order (PO)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Business Orders logs */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest block">Corporate B2B Purchase Order ledger</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-150">
                    <th className="p-3">PO Number</th>
                    <th className="p-3">Order Ref</th>
                    <th className="p-3">Order Date</th>
                    <th className="p-3 text-right">Invoice Subtotal</th>
                    <th className="p-3 text-center">Fulfillment Step</th>
                    <th className="p-3 text-center">Payment terms</th>
                    <th className="p-3">Associated Items</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {userSpecificOrders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400">
                        No corporate purchase orders registered. Complete a bulk quick-order to generate a Purchase Order (PO) ledger!
                      </td>
                    </tr>
                  ) : (
                    userSpecificOrders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-slate-50/50">
                        <td className="p-3 font-bold text-cyan-600 font-mono uppercase">{ord.poNumber || "PO-2026-REG"}</td>
                        <td className="p-3 font-mono text-slate-500">{ord.id}</td>
                        <td className="p-3 font-mono text-slate-500">
                          {new Date(ord.date).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                        <td className="p-3 text-right font-bold text-slate-900 font-mono">₹{ord.total.toLocaleString("en-IN")}</td>
                        <td className="p-3 text-center">
                          <span className="px-2 py-0.5 rounded bg-cyan-50 text-cyan-700 border border-cyan-100 text-[9px] font-black uppercase">
                            {ord.status}
                          </span>
                        </td>
                        <td className="p-3 text-center font-bold text-slate-600 font-sans">{ord.creditTerms || "Net 30"}</td>
                        <td className="p-3 text-slate-500 italic max-w-[200px] truncate">
                          {ord.items ? ord.items.map((it) => `${it.name} (x${it.qty})`).join(", ") : "Agritech Organic Bulk Seeds"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          3. ADMIN OPS DASHBOARD (PLATFORM OVERVIEW)
          ======================================================== */}
      {activeDashboardTab === "admin" && (
        <div className="space-y-6 animate-fadeIn">
          {/* Admin KPI row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Total Platform Revenue</span>
                <h3 className="text-xl font-black text-slate-900 mt-1">₹{analytics.salesTotal.toLocaleString("en-IN")}</h3>
                <span className="text-[10px] text-emerald-600 font-extrabold block mt-1">Combined B2B + B2C channels</span>
              </div>
              <div className="p-3.5 bg-indigo-50 text-indigo-600 rounded-xl">
                <DollarSign className="h-5 w-5" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">B2B Wholesale Share</span>
                <h3 className="text-xl font-black text-cyan-800 mt-1">₹{b2bRevenueTotal.toLocaleString("en-IN")}</h3>
                <span className="text-[10px] text-slate-500 block mt-1">From {b2bOrderCount} trade transactions</span>
              </div>
              <div className="p-3.5 bg-cyan-50 text-cyan-600 rounded-xl">
                <Building2 className="h-5 w-5" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">B2C Retail Share</span>
                <h3 className="text-xl font-black text-rose-850 mt-1">₹{b2cRevenueTotal.toLocaleString("en-IN")}</h3>
                <span className="text-[10px] text-slate-500 block mt-1">From {b2cOrderCount} consumer checkouts</span>
              </div>
              <div className="p-3.5 bg-rose-50 text-rose-500 rounded-xl">
                <ShoppingCart className="h-5 w-5" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Platform User Base</span>
                <h3 className="text-xl font-black text-slate-900 mt-1">{users.length} Account Profiles</h3>
                <span className="text-[10px] text-indigo-600 font-semibold block mt-1">Unified DB Schema</span>
              </div>
              <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-xl">
                <Users className="h-5 w-5" />
              </div>
            </div>
          </div>

          {/* Admin Analytical Graphs */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800">Dynamic Segment Split Ledger Analysis</h3>
                <p className="text-xs text-slate-400">Comparing real-time corporate wholesale volume versus personal consumer checkout performance</p>
              </div>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={[
                      { name: "Week 1", B2C: Math.floor(b2cRevenueTotal * 0.15), B2B: Math.floor(b2bRevenueTotal * 0.12) },
                      { name: "Week 2", B2C: Math.floor(b2cRevenueTotal * 0.28), B2B: Math.floor(b2bRevenueTotal * 0.25) },
                      { name: "Week 3", B2C: Math.floor(b2cRevenueTotal * 0.52), B2B: Math.floor(b2bRevenueTotal * 0.48) },
                      { name: "Week 4", B2C: b2cRevenueTotal, B2B: b2bRevenueTotal },
                    ]}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Line type="monotone" dataKey="B2C" stroke="#f43f5e" strokeWidth={3} name="B2C Consumer Sales (₹)" />
                    <Line type="monotone" dataKey="B2B" stroke="#06b6d4" strokeWidth={3} name="B2B Business Trade (₹)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-800">Revenue Distribution Pie</h3>
                <p className="text-xs text-slate-400">Corporate Trade (B2B) vs Direct Retail (B2C) ratios</p>
              </div>
              <div className="h-[180px] w-full flex items-center justify-center relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: "Corporate B2B", value: b2bRevenueTotal || 70000 },
                        { name: "Direct B2C", value: b2cRevenueTotal || 30000 },
                      ]}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      <Cell fill="#06b6d4" />
                      <Cell fill="#f43f5e" />
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-lg font-black text-slate-800">OS Vitals</span>
                  <span className="text-[9px] text-slate-400 font-bold uppercase">Dynamic Split</span>
                </div>
              </div>
              <div className="space-y-1.5 pt-2">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-cyan-500" />
                    <span className="font-semibold text-slate-600">Corporate B2B</span>
                  </div>
                  <span className="font-bold text-slate-850">₹{b2bRevenueTotal.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                    <span className="font-semibold text-slate-600">Direct B2C</span>
                  </div>
                  <span className="font-bold text-slate-850">₹{b2cRevenueTotal.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          4. SELLER DASHBOARD (MERCHANT DYNAMIC CATALOG PRICING)
          ======================================================== */}
      {activeDashboardTab === "seller" && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div>
              <h3 className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
                <Store className="h-5 w-5 text-emerald-600" />
                Seller Dynamic Pricing & Catalog Control Center
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Manage a single product catalog while adjusting pricing dynamically for different customer types (B2C Retail, B2B Wholesale, Contract Pricing, Custom Tariffs).
              </p>
            </div>

            {/* Interactive Pricing table editor */}
            <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-3xs">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase border-b border-slate-200">
                    <th className="p-4 pl-5">Product Details</th>
                    <th className="p-4">SKU Code</th>
                    <th className="p-4">Stock Status</th>
                    <th className="p-4 text-right">Retail price (B2C)</th>
                    <th className="p-4 text-right">Wholesale price (B2B)</th>
                    <th className="p-4 text-right">Dynamic Contract Rate</th>
                    <th className="p-4 text-right pr-5">Dynamic Tariff Update</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {products.map((p) => {
                    const isEditingThis = editingProductId === p.id;
                    const wholesaleRate = p.wholesalePrice || Math.floor(p.price * 0.75);
                    const contractRate = Math.floor(p.price * 0.65);

                    return (
                      <tr key={p.id} className="hover:bg-slate-50/40">
                        <td className="p-4 pl-5">
                          <div className="flex items-center gap-3">
                            <img src={p.thumbnail} alt={p.name} className="h-8 w-8 rounded-lg object-cover border" />
                            <div>
                              <span className="font-extrabold text-slate-800 block">{p.name}</span>
                              <span className="text-[10px] text-slate-400 capitalize">{p.unit} unit packing</span>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 font-mono font-semibold text-slate-500">{p.sku}</td>
                        <td className="p-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              p.stock > 0 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                            }`}
                          >
                            {p.stock} in stock
                          </span>
                        </td>
                        <td className="p-4 text-right font-bold text-slate-900">
                          {isEditingThis ? (
                            <input
                              type="number"
                              value={editPriceRetail}
                              onChange={(e) => setEditPriceRetail(parseInt(e.target.value) || 0)}
                              className="w-16 px-1.5 py-0.5 border border-indigo-300 rounded text-right text-xs focus:outline-none"
                            />
                          ) : (
                            `₹${p.price}`
                          )}
                        </td>
                        <td className="p-4 text-right font-bold text-cyan-700 font-mono">
                          {isEditingThis ? (
                            <input
                              type="number"
                              value={editPriceWholesale}
                              onChange={(e) => setEditPriceWholesale(parseInt(e.target.value) || 0)}
                              className="w-16 px-1.5 py-0.5 border border-indigo-300 rounded text-right text-xs focus:outline-none"
                            />
                          ) : (
                            `₹${wholesaleRate}`
                          )}
                        </td>
                        <td className="p-4 text-right text-slate-500 font-mono">₹{contractRate} (35% lock)</td>
                        <td className="p-4 text-right pr-5">
                          {isEditingThis ? (
                            <div className="flex justify-end gap-1.5">
                              <button
                                onClick={() => handleSaveProductPrices(p.id)}
                                className="px-2.5 py-1 bg-emerald-600 text-white rounded text-[10px] font-bold shadow-3xs"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => setEditingProductId(null)}
                                className="px-2.5 py-1 bg-slate-100 text-slate-600 border rounded text-[10px] font-bold"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => startEditingPrices(p)}
                              className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-100 rounded text-[10px] font-bold transition-all"
                            >
                              Edit dynamic pricing
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          5. DELIVERY DASHBOARD (LOGISTICS & HOME DISPATCH)
          ======================================================== */}
      {activeDashboardTab === "delivery" && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div>
              <h3 className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
                <Truck className="h-5 w-5 text-amber-500" />
                Fleet Logistics Dispatcher Timeline
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Real-time tracking of individual home deliveries (B2C) and corporate bulk dispatches (B2B). Automatically synchronizes with workflow steps.
              </p>
            </div>

            {/* Delivery Timeline Route simulator */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Active Logistics Timeline */}
              <div className="lg:col-span-8 bg-slate-50/50 border border-slate-150 rounded-2xl p-4 space-y-4">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest block">Fulfillment Dispatched Queue</h4>

                <div className="space-y-3">
                  {orders.slice(0, 4).map((ord, idx) => {
                    const isB2B = ord.orderType === "B2B";
                    return (
                      <div
                        key={ord.id}
                        className="bg-white border border-slate-200 p-4 rounded-xl shadow-3xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-800 text-xs font-mono">{ord.id}</span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-tight ${
                                isB2B
                                  ? "bg-cyan-50 text-cyan-700 border border-cyan-100"
                                  : "bg-rose-50 text-rose-700 border border-rose-100"
                              }`}
                            >
                              {ord.orderType || "B2C"}
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-500 mt-1 block">
                            👤 Client: <span className="font-semibold text-slate-700">{ord.customerName}</span>
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                            📍 Route: {isB2B ? "Sector 62 Central Warehouse ➔ Gurgaon Distribution Hub" : "Gurgaon Hub ➔ Flat 402 Royal Residency"}
                          </span>
                        </div>

                        <div className="flex sm:flex-col items-end gap-2 sm:gap-1 w-full sm:w-auto justify-between sm:justify-start">
                          <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-100 text-[9px] font-black uppercase">
                            🚚 {ord.status}
                          </span>
                          <span className="text-[9px] text-slate-400 font-bold block">Assigned: Ramesh Kumar</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Delivery Partner details */}
              <div className="lg:col-span-4 bg-slate-50/50 border border-slate-150 rounded-2xl p-4 space-y-4">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest block">Active Delivery Driver Status</h4>
                <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-3xs text-center space-y-3">
                  <img
                    src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&q=80"
                    alt="Ramesh Kumar"
                    className="h-16 w-16 rounded-full mx-auto object-cover border-2 border-amber-400"
                  />
                  <div>
                    <h5 className="text-sm font-black text-slate-900">Ramesh Kumar</h5>
                    <span className="text-[10px] text-slate-400 font-bold block mt-0.5">LAJO LOGISTICS DRIVER</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t text-xs">
                    <div>
                      <span className="text-[9px] text-slate-400 block font-bold">TODAY'S RIDES</span>
                      <span className="font-extrabold text-slate-800">12 Deliveries</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 block font-bold">TOTAL PAYOUT</span>
                      <span className="font-extrabold text-emerald-600">₹2,400</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          6. MARKETING DASHBOARD (CAMPAIGNS & REWARDS)
          ======================================================== */}
      {activeDashboardTab === "marketing" && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div>
              <h3 className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
                <Megaphone className="h-5 w-5 text-purple-600" />
                Marketing & Promotions Optimization Engine
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Configure discount rules, trigger points multipliers for B2C rewards program, and inspect campaigns performance dashboards.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Rewards Program Controller */}
              <div className="bg-slate-50/70 border border-slate-150 rounded-2xl p-5 space-y-4">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-purple-500" />
                  B2C Rewards Multiplier
                </h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Boost direct-consumer retail shopping by setting live loyalty multipliers. Applied to all checkout events.
                </p>

                <div className="space-y-3 bg-white p-3.5 border rounded-xl shadow-3xs">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Multiplier Status</span>
                  <div className="flex gap-1">
                    {["1.0x", "1.5x", "2.0x", "3.0x"].map((mult) => (
                      <button
                        key={mult}
                        onClick={() => { setPointsMultiplier(mult); triggerToast(`B2C loyalty rewards multiplier boosted to ${mult}!`); }}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-black transition-all border ${
                          pointsMultiplier === mult
                            ? "bg-purple-600 text-white border-purple-600"
                            : "bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        {mult}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Promo code creator */}
              <div className="bg-slate-50/70 border border-slate-150 rounded-2xl p-5 space-y-4">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-purple-500" />
                  Store OS Promotional Codes
                </h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Generate instant promotional discounts for consumer shopping checkouts.
                </p>

                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. LAJOBEST20"
                      value={activePromoCode}
                      onChange={(e) => setActivePromoCode(e.target.value)}
                      className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-purple-500 text-slate-800 font-mono font-bold"
                    />
                    <button
                      onClick={() => {
                        if (!activePromoCode) return;
                        triggerToast(`Campaign Promo Code "${activePromoCode.toUpperCase()}" initialized successfully!`);
                        setActivePromoCode("");
                      }}
                      className="px-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold"
                    >
                      Deploy
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="px-2 py-0.5 bg-slate-100 border text-[9px] font-mono rounded text-slate-500 font-bold uppercase">
                      FESTIVE10 (Active)
                    </span>
                    <span className="px-2 py-0.5 bg-slate-100 border text-[9px] font-mono rounded text-slate-500 font-bold uppercase">
                      B2B50LOT (Active)
                    </span>
                  </div>
                </div>
              </div>

              {/* Campaigns performance conversion */}
              <div className="bg-slate-50/70 border border-slate-150 rounded-2xl p-5 space-y-4">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
                  <Activity className="h-4 w-4 text-purple-500" />
                  Active Campaigns Funnel Conversion
                </h4>
                <div className="space-y-2 pt-1">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-slate-600">
                      <span>Monsoon Festive Emailer</span>
                      <span className="text-purple-600">74% click rate</span>
                    </div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-purple-500 h-full rounded-full" style={{ width: "74%" }} />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-slate-600">
                      <span>WhatsApp Store Alert Push</span>
                      <span className="text-purple-600">42% checkout click</span>
                    </div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-purple-400 h-full rounded-full" style={{ width: "42%" }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
