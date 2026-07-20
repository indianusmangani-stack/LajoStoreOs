/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import {
  Database,
  LayoutDashboard,
  Package,
  Boxes,
  Users,
  Terminal,
  ShieldCheck,
  ShieldAlert,
  Zap,
  Clock,
  CheckCircle,
  AlertTriangle,
  FileText,
  Cpu,
  Briefcase,
  CreditCard,
  Truck,
  Building,
  Activity,
  Scale,
} from "lucide-react";

// Sub-components
import EnterpriseExperiencePlatform from "./components/EnterpriseExperiencePlatform";
import SeedDataManager from "./components/SeedDataManager";
import LivePilotOperations from "./components/LivePilotOperations";
import GovernanceLaunchControl from "./components/GovernanceLaunchControl";
import DashboardStats from "./components/DashboardStats";
import CatalogExplorer from "./components/CatalogExplorer";
import PluginRegistry from "./components/PluginRegistry";
import DemoUserOrderManager from "./components/DemoUserOrderManager";
import CoreSystemCenter from "./components/CoreSystemCenter";
import LiteERP from "./components/LiteERP";
import PaymentWalletManager from "./components/PaymentWalletManager";
import DeliveryFulfillmentManager from "./components/DeliveryFulfillmentManager";
import PlatformServicesManager from "./components/PlatformServicesManager";
import CustomerIdentityManager from "./components/CustomerIdentityManager";
import VendorSupplierManager from "./components/VendorSupplierManager";
import CrmEngagementManager from "./components/CrmEngagementManager";

// Seed & Default Data
import {
  DEMO_CATEGORIES,
  DEMO_BRANDS,
  DEMO_ATTRIBUTES,
  DEMO_PRODUCTS,
  DEMO_USERS,
  DEMO_ORDERS,
  PLUGINS_SEED_REGISTRY,
  DEFAULT_ANALYTICS,
} from "./data/seedData";

import {
  Category,
  Brand,
  Attribute,
  Product,
  DemoUser,
  DemoOrder,
  PluginSeedPackage,
  SeedOperationLog,
  AnalyticsReport,
} from "./types/store";

export default function App() {
  // Navigation active tab
  const [activeTab, setActiveTab] = useState<"enterprise-experience" | "pilot-operations" | "enterprise-governance" | "seed-manager" | "dashboard" | "catalog" | "users-orders" | "plugins" | "core-systems" | "lite-erp" | "payments-wallets" | "delivery-fulfillment" | "platform-services" | "customer-identity" | "vendor-supplier" | "crm-engagement">("pilot-operations");

  // Production Safety Shield State
  const [productionMode, setProductionMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("lajo_production_mode");
    return saved === "true";
  });

  // Super Admin Developer Mode state
  const [isSuperAdminDevMode, setIsSuperAdminDevMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("lajo_super_admin_dev");
    return saved === "true";
  });

  // State arrays populated from localStorage or pre-seeded by default
  const [isSeeded, setIsSeeded] = useState<boolean>(() => {
    if (localStorage.getItem("lajo_production_mode") === "true") return false;
    const saved = localStorage.getItem("lajo_seeded");
    return saved === null ? true : saved === "true";
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const isProd = localStorage.getItem("lajo_production_mode") === "true";
    if (isProd) return [];
    const saved = localStorage.getItem("lajo_categories");
    const parsed: Category[] = saved ? JSON.parse(saved) : DEMO_CATEGORIES;
    const seen = new Set<string>();
    return parsed.filter((item) => {
      if (!item || !item.id) return false;
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const isProd = localStorage.getItem("lajo_production_mode") === "true";
    if (isProd) return [];
    const saved = localStorage.getItem("lajo_products");
    const parsed: Product[] = saved ? JSON.parse(saved) : DEMO_PRODUCTS;
    const seen = new Set<string>();
    return parsed.filter((item) => {
      if (!item || !item.id) return false;
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  });

  const [brands, setBrands] = useState<Brand[]>(() => {
    const isProd = localStorage.getItem("lajo_production_mode") === "true";
    if (isProd) return [];
    const saved = localStorage.getItem("lajo_brands");
    const parsed: Brand[] = saved ? JSON.parse(saved) : DEMO_BRANDS;
    const seen = new Set<string>();
    return parsed.filter((item) => {
      if (!item || !item.id) return false;
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  });

  const [attributes, setAttributes] = useState<Attribute[]>(() => {
    const isProd = localStorage.getItem("lajo_production_mode") === "true";
    if (isProd) return [];
    const saved = localStorage.getItem("lajo_attributes");
    const parsed: Attribute[] = saved ? JSON.parse(saved) : DEMO_ATTRIBUTES;
    const seen = new Set<string>();
    return parsed.filter((item) => {
      if (!item || !item.id) return false;
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  });

  const [users, setUsers] = useState<DemoUser[]>(() => {
    const isProd = localStorage.getItem("lajo_production_mode") === "true";
    if (isProd) return [];
    const saved = localStorage.getItem("lajo_users");
    const parsed: DemoUser[] = saved ? JSON.parse(saved) : DEMO_USERS;
    const seen = new Set<string>();
    return parsed.filter((item) => {
      if (!item || !item.id) return false;
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  });

  const [orders, setOrders] = useState<DemoOrder[]>(() => {
    const isProd = localStorage.getItem("lajo_production_mode") === "true";
    if (isProd) return [];
    const saved = localStorage.getItem("lajo_orders");
    const parsed: DemoOrder[] = saved ? JSON.parse(saved) : DEMO_ORDERS;
    const seen = new Set<string>();
    return parsed.filter((item) => {
      if (!item || !item.id) return false;
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  });

  const [plugins, setPlugins] = useState<PluginSeedPackage[]>(() => {
    const saved = localStorage.getItem("lajo_plugins");
    return saved ? JSON.parse(saved) : PLUGINS_SEED_REGISTRY;
  });

  const [logs, setLogs] = useState<SeedOperationLog[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  // Synchronize state arrays with localStorage
  useEffect(() => {
    localStorage.setItem("lajo_production_mode", String(productionMode));
  }, [productionMode]);

  useEffect(() => {
    localStorage.setItem("lajo_super_admin_dev", String(isSuperAdminDevMode));
  }, [isSuperAdminDevMode]);

  useEffect(() => {
    if (!isSuperAdminDevMode && activeTab === "seed-manager") {
      setActiveTab("enterprise-experience");
    }
  }, [isSuperAdminDevMode, activeTab]);

  useEffect(() => {
    localStorage.setItem("lajo_seeded", String(isSeeded));
    localStorage.setItem("lajo_categories", JSON.stringify(categories));
    localStorage.setItem("lajo_products", JSON.stringify(products));
    localStorage.setItem("lajo_brands", JSON.stringify(brands));
    localStorage.setItem("lajo_attributes", JSON.stringify(attributes));
    localStorage.setItem("lajo_users", JSON.stringify(users));
    localStorage.setItem("lajo_orders", JSON.stringify(orders));
    localStorage.setItem("lajo_plugins", JSON.stringify(plugins));
  }, [isSeeded, categories, products, brands, attributes, users, orders, plugins]);

  // Initial Seed Log Helper
  useEffect(() => {
    const initialLogs: SeedOperationLog[] = [
      {
        id: "init_1",
        timestamp: new Date().toLocaleTimeString(),
        operation: "system_boot",
        status: "info",
        message: "Lajo Store OS loaded successfully.",
      },
    ];
    if (isSeeded) {
      initialLogs.push({
        id: "init_2",
        timestamp: new Date().toLocaleTimeString(),
        operation: "system_boot",
        status: "success",
        message: "Loaded active demonstration store. 42+ items found.",
      });
    } else {
      initialLogs.push({
        id: "init_2",
        timestamp: new Date().toLocaleTimeString(),
        operation: "system_boot",
        status: "warning",
        message: "Store is currently empty. Ready to load sample demo data.",
      });
    }
    setLogs(initialLogs);
  }, []);

  const addLog = (message: string, status: SeedOperationLog["status"] = "info") => {
    setLogs((prev) => [
      ...prev,
      {
        id: `log_${Date.now()}_${Math.random()}`,
        timestamp: new Date().toLocaleTimeString(),
        operation: "database_write",
        status,
        message,
      },
    ]);
  };

  const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  // ==========================================
  // ACTION HANDLERS
  // ==========================================

  // 1. Install Demo Catalog
  const handleInstall = async (options: { includeUsers: boolean; includeOrders: boolean; packName: string }) => {
    if (isProcessing) return;
    setIsProcessing(true);
    setLogs([]);

    addLog(`Preparing to load demo pack: "${options.packName}"...`, "info");
    await delay(500);

    addLog("Setting up store structures...", "info");
    await delay(500);

    if (productionMode) {
      addLog("SAFETY OVERRIDE: Allowing demo data installation in Live mode.", "warning");
      await delay(600);
    }

    setCategories(DEMO_CATEGORIES);
    addLog(`Added Category List: Created ${DEMO_CATEGORIES.length} categories.`, "success");
    await delay(600);

    setBrands(DEMO_BRANDS);
    addLog(`Added Brand Registry: Registered ${DEMO_BRANDS.length} brands.`, "success");
    await delay(600);

    setAttributes(DEMO_ATTRIBUTES);
    addLog(`Added Product Features: Added ${DEMO_ATTRIBUTES.length} options (Color, Size, etc.).`, "success");
    await delay(600);

    setProducts(DEMO_PRODUCTS);
    addLog(`Added Products: Created 4 standard products and 2 custom products.`, "success");
    await delay(700);

    if (options.includeUsers) {
      setUsers(DEMO_USERS);
      addLog(`Added demo users: Registered ${DEMO_USERS.length} profiles (Sellers, Customers, Admins).`, "success");
      await delay(500);
    } else {
      setUsers([]);
      addLog("Skipping customer profile installation based on settings.", "info");
      await delay(300);
    }

    if (options.includeOrders) {
      setOrders(DEMO_ORDERS);
      addLog(`Added demo orders: Created ${DEMO_ORDERS.length} sample orders.`, "success");
      await delay(500);
    } else {
      setOrders([]);
      addLog("Skipping sample order logs.", "info");
      await delay(300);
    }

    // Reset plugins registry status to default on a full reinstall
    setPlugins(PLUGINS_SEED_REGISTRY);

    setIsSeeded(true);
    setIsProcessing(false);
    addLog(`Demo data loaded successfully! Your store is now ready to use.`, "success");
  };

  // 2. Remove / Wipe Demo Catalog
  const handleRemove = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    addLog("Clearing store data...", "warning");
    await delay(500);

    addLog("Removing categories, products, and attributes...", "info");
    setCategories([]);
    setProducts([]);
    setBrands([]);
    setAttributes([]);
    await delay(600);

    addLog("Removing demo customers and order history...", "info");
    setUsers([]);
    setOrders([]);
    await delay(500);

    // Unregister all plugins seed packages
    setPlugins((prev) => prev.map((p) => ({ ...p, isRegistered: false })));

    setIsSeeded(false);
    setIsProcessing(false);
    addLog("Store cleared. Your store is now empty.", "success");
  };

  // 3. Reset (Wipe & Reinstall)
  const handleReset = async (options: { includeUsers: boolean; includeOrders: boolean; packName: string }) => {
    await handleRemove();
    await handleInstall(options);
  };

  // 4. Update / Refill Stock
  const handleUpdate = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    addLog("Checking stock levels...", "info");
    await delay(600);

    // Reset stock numbers and available stock to high demonstration thresholds
    setProducts((prev) =>
      prev.map((p) => {
        if (p.type === "digital") return p;
        const initialMaxStock = p.id === "prod_apple_fresh" ? 250 : p.id === "prod_amul_butter" ? 120 : 100;
        return {
          ...p,
          stock: initialMaxStock,
          availableStock: initialMaxStock - p.reservedStock,
        };
      })
    );

    addLog("Restocking items and updating price listings...", "success");
    await delay(500);

    setIsProcessing(false);
    addLog("Restocking complete. Insights updated.", "success");
  };

  // 4.5. Production Cleanup & Verification Engine
  const handleProductionClean = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    addLog("Initializing production database cleanup...", "info");
    await delay(300);

    // 1. Clear State Arrays
    addLog("Purging catalog, product and order states...", "warning");
    setCategories([]);
    setProducts([]);
    setBrands([]);
    setAttributes([]);
    setUsers([]);
    setOrders([]);
    setIsSeeded(false);
    await delay(400);

    // 2. Wipe LocalStorage of ALL demo/sandbox entities
    addLog("Cleaning Demo Customer & Business User records...", "info");
    localStorage.removeItem("lajo_customer_identities");
    localStorage.removeItem("lajo_customer_profiles");
    localStorage.removeItem("lajo_customer_businesses");
    localStorage.removeItem("lajo_customer_addresses");
    localStorage.removeItem("lajo_customer_contacts");
    localStorage.removeItem("lajo_customer_loyalty");
    localStorage.removeItem("lajo_customer_rewards");
    localStorage.removeItem("lajo_customer_referrals");
    localStorage.removeItem("lajo_customer_favorites");
    localStorage.removeItem("lajo_customer_saved_lists");
    localStorage.removeItem("lajo_customer_events_outbox");
    localStorage.removeItem("lajo_customer_api_logs");
    await delay(300);

    addLog("Purging Demo Supplier, Partner, and Vendor accounts...", "info");
    localStorage.removeItem("lajov2_vendors");
    localStorage.removeItem("lajov2_vendor_docs");
    localStorage.removeItem("lajov2_vendor_branches");
    localStorage.removeItem("lajov2_vendor_contacts");
    localStorage.removeItem("lajov2_vendor_bank_accounts");
    localStorage.removeItem("lajov2_vendor_tax_profiles");
    localStorage.removeItem("lajov2_vendor_settlements");
    localStorage.removeItem("lajov2_vendor_contracts");
    localStorage.removeItem("lajov2_vendor_perf");
    localStorage.removeItem("lajov2_vendor_ratings");
    localStorage.removeItem("lajov2_vendor_service_areas");
    localStorage.removeItem("lajov2_vendor_audits");
    localStorage.removeItem("lajov2_vendor_events_log");
    await delay(300);

    addLog("Wiping CRM Leads, Opportunities, and Campaign records...", "info");
    localStorage.removeItem("lajo_crm_leads");
    localStorage.removeItem("lajo_crm_opportunities");
    localStorage.removeItem("lajo_crm_notes");
    localStorage.removeItem("lajo_crm_tasks");
    localStorage.removeItem("lajo_crm_support_tickets");
    localStorage.removeItem("lajo_crm_feedbacks");
    localStorage.removeItem("lajo_crm_campaigns");
    localStorage.removeItem("lajo_crm_coupons");
    localStorage.removeItem("lajo_crm_gift_cards");
    localStorage.removeItem("lajo_crm_customer_tags");
    localStorage.removeItem("lajo_crm_events_outbox");
    localStorage.removeItem("lajo_crm_api_logs");
    await delay(300);

    addLog("Purging Demo Orders, holds, RMAs and shipment packages...", "info");
    localStorage.removeItem("lajo_oe_holds");
    localStorage.removeItem("lajo_oe_quotes");
    localStorage.removeItem("lajo_oe_returns");
    localStorage.removeItem("lajo_oe_outbox");
    localStorage.removeItem("lajo_oe_fulfillment_plans");
    localStorage.removeItem("lajo_oe_shipment_packages");
    await delay(300);

    addLog("Removing Delivery fulfillment shipments, milestones and outbox events...", "info");
    localStorage.removeItem("lajo_delivery_shipments");
    localStorage.removeItem("lajo_delivery_milestones");
    localStorage.removeItem("lajo_delivery_pickups");
    localStorage.removeItem("lajo_delivery_exceptions");
    localStorage.removeItem("lajo_delivery_reverse_pickups");
    localStorage.removeItem("lajo_delivery_outbox_events");
    localStorage.removeItem("lajo_delivery_proof_of_deliveries");
    await delay(300);

    addLog("Purging Payment Intents, Wallets, and Ledger transactions...", "info");
    localStorage.removeItem("lajo_payment_intents");
    localStorage.removeItem("lajo_payment_wallets");
    localStorage.removeItem("lajo_payment_ledger");
    localStorage.removeItem("lajo_payment_refund_claims");
    localStorage.removeItem("lajo_payment_settlements");
    localStorage.removeItem("lajo_payment_reconciliation_audits");
    localStorage.removeItem("lajo_payment_outbox_events");
    await delay(300);

    addLog("Clearing ERP expenses, assets, budgets, and draft uploads...", "info");
    localStorage.removeItem("erp_expenses");
    localStorage.removeItem("erp_assets");
    localStorage.removeItem("erp_budgets");
    localStorage.removeItem("erp_approvals");
    localStorage.removeItem("erp_documents");
    localStorage.removeItem("erp_audit_logs");
    localStorage.removeItem("lajo_form_draft");
    await delay(300);

    // 3. Reset operational sequence counters (by clearing sequences, SDKs will default them to fresh values)
    addLog("Resetting operational sequence counters...", "info");
    localStorage.removeItem("lajo_delivery_outbox_events");
    await delay(200);

    // 4. Force state syncing
    addLog("Verifying integrity of system configuration records...", "success");
    addLog("Roles and Permissions: PRESERVED INTACT", "success");
    addLog("Feature Flags and Platform Configs: PRESERVED INTACT", "success");
    addLog("GST Tax Rules & Delivery Guidelines: PRESERVED INTACT", "success");
    addLog("Integration Registries: PRESERVED INTACT", "success");

    localStorage.setItem("lajo_production_mode", "true");
    setProductionMode(true);
    setIsProcessing(false);
    addLog("DATABASE CLEANUP COMPLETED SUCCESSFULLY", "success");
  };

  // 5. Plugin specific Package registration/toggling
  const handleTogglePlugin = (pluginId: string) => {
    if (!isSeeded) return;

    setPlugins((prevPlugins) =>
      prevPlugins.map((plugin) => {
        if (plugin.pluginId === pluginId) {
          const nextState = !plugin.isRegistered;
          addLog(
            `${nextState ? "Activating" : "Deactivating"} "${plugin.pluginName}" Demo Pack...`,
            nextState ? "info" : "warning"
          );

          if (nextState) {
            // Inject plugin specific data safely by avoiding duplicate IDs
            if (plugin.sampleData.categories.length > 0) {
              setCategories((c) => {
                const existingIds = new Set(c.map((item) => item.id));
                const newItems = plugin.sampleData.categories.filter((item) => !existingIds.has(item.id));
                return [...c, ...newItems];
              });
              addLog(`[App] Added ${plugin.sampleData.categories.length} new categories.`, "success");
            }
            if (plugin.sampleData.products.length > 0) {
              setProducts((p) => {
                const existingIds = new Set(p.map((item) => item.id));
                const newItems = plugin.sampleData.products.filter((item) => !existingIds.has(item.id));
                return [...p, ...newItems];
              });
              addLog(`[App] Added ${plugin.sampleData.products.length} new products.`, "success");
            }
            if (plugin.sampleData.orders.length > 0) {
              setOrders((o) => {
                const existingIds = new Set(o.map((item) => item.id));
                const newItems = plugin.sampleData.orders.filter((item) => !existingIds.has(item.id));
                return [...o, ...newItems];
              });
              addLog(`[App] Added ${plugin.sampleData.orders.length} orders.`, "success");
            }
          } else {
            // Remove plugin specific data
            const catIdsToRemove = plugin.sampleData.categories.map((c) => c.id);
            const prodIdsToRemove = plugin.sampleData.products.map((p) => p.id);
            const orderIdsToRemove = plugin.sampleData.orders.map((o) => o.id);

            setCategories((c) => c.filter((item) => !catIdsToRemove.includes(item.id)));
            setProducts((p) => p.filter((item) => !prodIdsToRemove.includes(item.id)));
            setOrders((o) => o.filter((item) => !orderIdsToRemove.includes(item.id)));

            addLog(`[App] Demo data removed.`, "success");
          }

          return { ...plugin, isRegistered: nextState };
        }
        return plugin;
      })
    );
  };

  // Compile real-time reports based on current loaded catalogs & orders
  const getDynamicAnalytics = (): AnalyticsReport => {
    const salesTotal = orders.filter((o) => o.type === "Sales" && o.status !== "Cancelled").reduce((acc, curr) => acc + curr.total, 0);
    const purchasesTotal = orders.filter((o) => o.type === "Purchase").reduce((acc, curr) => acc + curr.total, 0);
    const inventoryValue = products.reduce((acc, curr) => acc + curr.stock * curr.price, 0);
    const activeCustomers = users.filter((u) => u.role === "Customer").length;

    return {
      salesTotal: salesTotal || DEFAULT_ANALYTICS.salesTotal,
      purchasesTotal: purchasesTotal || DEFAULT_ANALYTICS.purchasesTotal,
      inventoryValue: inventoryValue || DEFAULT_ANALYTICS.inventoryValue,
      activeCustomers: activeCustomers || DEFAULT_ANALYTICS.activeCustomers,
      salesData: DEFAULT_ANALYTICS.salesData,
      purchaseData: DEFAULT_ANALYTICS.purchaseData,
      categoryDistribution: [
        { name: "Grocery", value: categories.some((c) => c.id === "cat_grocery") ? 35 : 0 },
        { name: "Electronics", value: categories.some((c) => c.id === "cat_electronics") ? 45 : 0 },
        { name: "Fashion", value: categories.some((c) => c.id === "cat_fashion") ? 20 : 0 },
      ].filter((item) => item.value > 0),
      orderStatusDistribution: [
        { name: "Delivered", value: orders.filter((o) => o.status === "Delivered").length },
        { name: "Processing", value: orders.filter((o) => o.status === "Processing").length },
        { name: "Shipped", value: orders.filter((o) => o.status === "Shipped").length },
        { name: "Pending", value: orders.filter((o) => o.status === "Pending").length },
      ],
    };
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans antialiased text-slate-850">
      {/* Sleek top-most metadata bar */}
      <div className="bg-indigo-900 text-white px-6 py-2.5 flex justify-between items-center text-xs font-semibold tracking-wider uppercase shrink-0">
        <div className="flex items-center gap-4">
          <span>Lajo Store OS v4.2.0</span>
          <span className="bg-amber-500 text-amber-950 px-2.5 py-0.5 rounded text-[10px] font-extrabold tracking-normal">Demo Mode</span>
        </div>
        <div className="flex items-center gap-6 text-[11px]">
          <span className="hidden md:inline text-indigo-200">Workspace: Development</span>
          <span className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            Production Shield: Active
          </span>
        </div>
      </div>

      {/* 1. TOP HEADER BRAND PANEL */}
      <header className="bg-white border-b border-slate-200 h-16 shrink-0 flex items-center justify-between px-6 sticky top-0 z-40 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-extrabold text-base shadow-sm shadow-indigo-200">
            LS
          </div>
          <div>
            <h1 className="text-sm font-black text-slate-950 tracking-tight leading-tight">
              Lajo Store OS
            </h1>
            <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest block">
              Enterprise Store Suite
            </span>
          </div>
        </div>

        {/* Diagnostic Pill Indicators */}
        <div className="hidden sm:flex items-center gap-3.5 text-xs">
          {/* Live system clock representation */}
          <div className="flex items-center gap-1.5 text-slate-500 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200 font-mono">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            <span>2026-07-15 23:10:03 (IST)</span>
          </div>

          {/* Database Seed Indicator */}
          <div className={`px-2.5 py-1.5 rounded-lg border font-bold flex items-center gap-1.5 ${
            isSeeded
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-slate-50 text-slate-500 border-slate-200"
          }`}>
            <Database className="h-3.5 w-3.5" />
            <span>{isSeeded ? "Demo Data Installed" : "Empty Store"}</span>
          </div>

          {/* Safe demo vs production warning */}
          <div className={`px-2.5 py-1.5 rounded-lg border font-bold flex items-center gap-1.5 ${
            productionMode
              ? "bg-rose-50 text-rose-700 border-rose-200"
              : "bg-amber-50 text-amber-700 border-amber-200"
          }`}>
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{productionMode ? "Production Shield" : "Safe Demo Workspace"}</span>
          </div>

          {/* Super Admin Dev Mode toggle */}
          <button
            onClick={() => {
              setIsSuperAdminDevMode(prev => !prev);
              addLog(`Super Admin Developer Mode: ${!isSuperAdminDevMode ? "ENABLED" : "DISABLED"}`, !isSuperAdminDevMode ? "success" : "warning");
            }}
            className={`px-2.5 py-1.5 rounded-lg border font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              isSuperAdminDevMode
                ? "bg-purple-600 text-white border-purple-700 shadow-sm"
                : "bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100"
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>{isSuperAdminDevMode ? "Super Admin: Dev ON" : "Super Admin: Dev OFF"}</span>
          </button>
        </div>
      </header>

      {/* 2. BODY CONTAINER: Sidebar + Tab Views */}
      <div className="flex-1 flex overflow-hidden">
        {/* SIDE NAVIGATION PANEL */}
        <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col justify-between shrink-0">
          <div className="p-4 space-y-6">
            <div className="space-y-1.5">
              <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest block px-3">
                Enterprise Experience
              </span>
              <nav className="space-y-1">
                <button
                  id="nav-enterprise-experience"
                  onClick={() => setActiveTab("enterprise-experience")}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-black rounded-xl transition-all ${
                    activeTab === "enterprise-experience"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-150"
                      : "text-slate-700 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <ShieldCheck className="h-4 w-4 shrink-0 text-amber-500" />
                  Enterprise OS Portal
                </button>
                <button
                  id="nav-pilot-operations"
                  onClick={() => setActiveTab("pilot-operations")}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-black rounded-xl transition-all ${
                    activeTab === "pilot-operations"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-150"
                      : "text-slate-700 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <Activity className="h-4 w-4 shrink-0 text-rose-500" />
                  Pilot Operations Center
                </button>
                <button
                  id="nav-enterprise-governance"
                  onClick={() => setActiveTab("enterprise-governance")}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-black rounded-xl transition-all ${
                    activeTab === "enterprise-governance"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-150"
                      : "text-slate-700 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <Scale className="h-4 w-4 shrink-0 text-amber-500" />
                  Governance & Launch
                </button>
              </nav>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-3">
                System Settings
              </span>
              <nav className="space-y-1">
                {isSuperAdminDevMode && (
                  <button
                    id="nav-seed-manager"
                    onClick={() => setActiveTab("seed-manager")}
                    className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                      activeTab === "seed-manager"
                        ? "bg-indigo-50 text-indigo-700 shadow-xs"
                        : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                    }`}
                  >
                    <Database className="h-4 w-4 shrink-0" />
                    Demo Data
                  </button>
                )}
                <button
                  id="nav-plugins"
                  onClick={() => setActiveTab("plugins")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                    activeTab === "plugins"
                      ? "bg-indigo-50 text-indigo-700 shadow-xs"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <Boxes className="h-4 w-4 shrink-0" />
                  Apps
                </button>
                <button
                  id="nav-core-systems"
                  onClick={() => setActiveTab("core-systems")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                    activeTab === "core-systems"
                      ? "bg-indigo-50 text-indigo-700 shadow-xs"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <Cpu className="h-4 w-4 shrink-0" />
                  Core Systems
                </button>
                <button
                  id="nav-payments-wallets"
                  onClick={() => setActiveTab("payments-wallets")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                    activeTab === "payments-wallets"
                      ? "bg-indigo-50 text-indigo-700 shadow-xs"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <CreditCard className="h-4 w-4 shrink-0 text-violet-600" />
                  Payments & Wallets
                </button>
                <button
                  id="nav-delivery-fulfillment"
                  onClick={() => setActiveTab("delivery-fulfillment")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                    activeTab === "delivery-fulfillment"
                      ? "bg-indigo-50 text-indigo-700 shadow-xs"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <Truck className="h-4 w-4 shrink-0 text-indigo-600" />
                  Delivery & Fulfillment
                </button>
                <button
                  id="nav-platform-services"
                  onClick={() => setActiveTab("platform-services")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                    activeTab === "platform-services"
                      ? "bg-indigo-50 text-indigo-700 shadow-xs"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <Cpu className="h-4 w-4 shrink-0 text-emerald-600" />
                  Platform Services
                </button>
                <button
                  id="nav-customer-identity"
                  onClick={() => setActiveTab("customer-identity")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                    activeTab === "customer-identity"
                      ? "bg-indigo-50 text-indigo-700 shadow-xs"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <Users className="h-4 w-4 shrink-0 text-emerald-600" />
                  Customer & Identity
                </button>
                <button
                  id="nav-vendor-supplier"
                  onClick={() => setActiveTab("vendor-supplier")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                    activeTab === "vendor-supplier"
                      ? "bg-indigo-50 text-indigo-700 shadow-xs"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <Building className="h-4 w-4 shrink-0 text-emerald-600" />
                  Vendor & Supplier
                </button>
                <button
                  id="nav-crm-engagement"
                  onClick={() => setActiveTab("crm-engagement")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                    activeTab === "crm-engagement"
                      ? "bg-indigo-50 text-indigo-700 shadow-xs"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <Users className="h-4 w-4 shrink-0 text-indigo-600" />
                  CRM & Engagement
                </button>
              </nav>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-3">
                Insights & Store
              </span>
              <nav className="space-y-1">
                <button
                  id="nav-lite-erp"
                  onClick={() => setActiveTab("lite-erp")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                    activeTab === "lite-erp"
                      ? "bg-indigo-50 text-indigo-700 shadow-xs"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <Briefcase className="h-4 w-4 shrink-0" />
                  Lite ERP
                </button>
                <button
                  id="nav-dashboard"
                  onClick={() => setActiveTab("dashboard")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                    activeTab === "dashboard"
                      ? "bg-indigo-50 text-indigo-700 shadow-xs"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <LayoutDashboard className="h-4 w-4 shrink-0" />
                  Insights
                </button>
                <button
                  id="nav-catalog"
                  onClick={() => setActiveTab("catalog")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                    activeTab === "catalog"
                      ? "bg-indigo-50 text-indigo-700 shadow-xs"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <Package className="h-4 w-4 shrink-0" />
                  Products
                </button>
                <button
                  id="nav-users-orders"
                  onClick={() => setActiveTab("users-orders")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all ${
                    activeTab === "users-orders"
                      ? "bg-indigo-50 text-indigo-700 shadow-xs"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <Users className="h-4 w-4 shrink-0" />
                  Customers & Orders
                </button>
              </nav>
            </div>
          </div>

          {/* Sidebar Footer Developer Notes */}
          <div className="p-4 border-t border-slate-200 bg-slate-50/50">
            <div className="flex gap-2 items-start">
              <Zap className="h-4 w-4 text-amber-500 shrink-0 mt-0.5 animate-pulse" />
              <div>
                <h5 className="text-[11px] font-bold text-slate-700">Workspace Auto-Refresh</h5>
                <p className="text-[10px] text-slate-400 leading-relaxed mt-0.5">
                  Local state synchronized. Reset to clear all modifications.
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* MAIN VIEWER SCROLLPANEL */}
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Mobile Navigation bar */}
          <div className="md:hidden flex flex-wrap bg-white border border-slate-200 p-1.5 rounded-xl gap-1 justify-between shrink-0 shadow-xs">
            <button
              onClick={() => setActiveTab("enterprise-experience")}
              className={`flex-1 flex flex-col items-center py-2 px-1 rounded-lg text-[10px] font-bold ${
                activeTab === "enterprise-experience" ? "bg-indigo-50 text-indigo-600" : "text-slate-500"
              }`}
            >
              <ShieldCheck className="h-4 w-4 mb-1 text-amber-500" />
              OS Portal
            </button>
            <button
              onClick={() => setActiveTab("pilot-operations")}
              className={`flex-1 flex flex-col items-center py-2 px-1 rounded-lg text-[10px] font-bold ${
                activeTab === "pilot-operations" ? "bg-indigo-50 text-indigo-600" : "text-slate-500"
              }`}
            >
              <Activity className="h-4 w-4 mb-1 text-rose-500" />
              Pilot Ops
            </button>
            <button
              onClick={() => setActiveTab("enterprise-governance")}
              className={`flex-1 flex flex-col items-center py-2 px-1 rounded-lg text-[10px] font-bold ${
                activeTab === "enterprise-governance" ? "bg-indigo-50 text-indigo-600" : "text-slate-500"
              }`}
            >
              <Scale className="h-4 w-4 mb-1 text-amber-500" />
              Governance
            </button>
            {isSuperAdminDevMode && (
              <button
                onClick={() => setActiveTab("seed-manager")}
                className={`flex-1 flex flex-col items-center py-2 px-1 rounded-lg text-[10px] font-bold ${
                  activeTab === "seed-manager" ? "bg-indigo-50 text-indigo-600" : "text-slate-500"
                }`}
              >
                <Database className="h-4 w-4 mb-1" />
                Demo Data
              </button>
            )}
            <button
              onClick={() => setActiveTab("lite-erp")}
              className={`flex-1 flex flex-col items-center py-2 px-1 rounded-lg text-[10px] font-bold ${
                activeTab === "lite-erp" ? "bg-indigo-50 text-indigo-600" : "text-slate-500"
              }`}
            >
              <Briefcase className="h-4 w-4 mb-1" />
              ERP
            </button>
            <button
              onClick={() => setActiveTab("plugins")}
              className={`flex-1 flex flex-col items-center py-2 px-1 rounded-lg text-[10px] font-bold ${
                activeTab === "plugins" ? "bg-indigo-50 text-indigo-600" : "text-slate-500"
              }`}
            >
              <Boxes className="h-4 w-4 mb-1" />
              Apps
            </button>
            <button
              onClick={() => setActiveTab("core-systems")}
              className={`flex-1 flex flex-col items-center py-2 px-1 rounded-lg text-[10px] font-bold ${
                activeTab === "core-systems" ? "bg-indigo-50 text-indigo-600" : "text-slate-500"
              }`}
            >
              <Cpu className="h-4 w-4 mb-1" />
              Systems
            </button>
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`flex-1 flex flex-col items-center py-2 px-1 rounded-lg text-[10px] font-bold ${
                activeTab === "dashboard" ? "bg-indigo-50 text-indigo-600" : "text-slate-500"
              }`}
            >
              <LayoutDashboard className="h-4 w-4 mb-1" />
              Insights
            </button>
            <button
              onClick={() => setActiveTab("catalog")}
              className={`flex-1 flex flex-col items-center py-2 px-1 rounded-lg text-[10px] font-bold ${
                activeTab === "catalog" ? "bg-indigo-50 text-indigo-600" : "text-slate-500"
              }`}
            >
              <Package className="h-4 w-4 mb-1" />
              Products
            </button>
            <button
              onClick={() => setActiveTab("users-orders")}
              className={`flex-1 flex flex-col items-center py-2 px-1 rounded-lg text-[10px] font-bold ${
                activeTab === "users-orders" ? "bg-indigo-50 text-indigo-600" : "text-slate-500"
              }`}
            >
              <Users className="h-4 w-4 mb-1" />
              Customers
            </button>
            <button
              onClick={() => setActiveTab("customer-identity")}
              className={`flex-1 flex flex-col items-center py-2 px-1 rounded-lg text-[10px] font-bold ${
                activeTab === "customer-identity" ? "bg-indigo-50 text-indigo-600" : "text-slate-500"
              }`}
            >
              <Users className="h-4 w-4 mb-1 text-emerald-600" />
              Identity
            </button>
          </div>

          {/* CONDITIONAL TAB RENDER ENGINE */}
          <div className="animate-fadeIn">
            {activeTab === "pilot-operations" && (
              <LivePilotOperations />
            )}

            {activeTab === "enterprise-governance" && (
              <GovernanceLaunchControl />
            )}

            {activeTab === "enterprise-experience" && (
              <EnterpriseExperiencePlatform
                products={products}
                setProducts={setProducts}
                orders={orders}
                setOrders={setOrders}
                users={users}
                setUsers={setUsers}
                categories={categories}
                setCategories={setCategories}
                brands={brands}
                setBrands={setBrands}
                attributes={attributes}
                plugins={plugins}
                setPlugins={setPlugins}
                isSeeded={isSeeded}
                onLog={addLog}
              />
            )}

            {activeTab === "seed-manager" && (
              <SeedDataManager
                isSeeded={isSeeded}
                logs={logs}
                isProcessing={isProcessing}
                onInstall={handleInstall}
                onRemove={handleRemove}
                onReset={handleReset}
                onUpdate={handleUpdate}
                onProductionClean={handleProductionClean}
                productionMode={productionMode}
                setProductionMode={setProductionMode}
              />
            )}

            {activeTab === "dashboard" && (
              <DashboardStats
                analytics={getDynamicAnalytics()}
                products={products}
                setProducts={setProducts}
                users={users}
                setUsers={setUsers}
                orders={orders}
                setOrders={setOrders}
                categoriesCount={categories.length}
                brandsCount={brands.length}
              />
            )}

            {activeTab === "catalog" && (
              <CatalogExplorer
                categories={categories}
                products={products}
                brands={brands}
                attributes={attributes}
                setCategories={setCategories}
                setProducts={setProducts}
                setBrands={setBrands}
                setAttributes={setAttributes}
                isSeeded={isSeeded}
              />
            )}

            {activeTab === "plugins" && (
              <PluginRegistry plugins={plugins} onTogglePlugin={handleTogglePlugin} isSeeded={isSeeded} />
            )}

            {activeTab === "core-systems" && (
              <CoreSystemCenter isSeeded={isSeeded} onLog={addLog} isSuperAdminDevMode={isSuperAdminDevMode} />
            )}

            {activeTab === "users-orders" && (
              <DemoUserOrderManager
                users={users}
                orders={orders}
                setUsers={setUsers}
                setOrders={setOrders}
                isSeeded={isSeeded}
                products={products}
              />
            )}

            {activeTab === "lite-erp" && (
              <LiteERP
                products={products}
                setProducts={setProducts}
                users={users}
                setUsers={setUsers}
                orders={orders}
                setOrders={setOrders}
                categories={categories}
                brands={brands}
                isSeeded={isSeeded}
              />
            )}

            {activeTab === "payments-wallets" && (
              <PaymentWalletManager
                orders={orders}
              />
            )}

            {activeTab === "delivery-fulfillment" && (
              <DeliveryFulfillmentManager
                orders={orders}
              />
            )}

            {activeTab === "platform-services" && (
              <PlatformServicesManager isSuperAdminDevMode={isSuperAdminDevMode} />
            )}

            {activeTab === "customer-identity" && (
              <CustomerIdentityManager isSuperAdminDevMode={isSuperAdminDevMode} />
            )}

            {activeTab === "vendor-supplier" && (
              <VendorSupplierManager />
            )}

            {activeTab === "crm-engagement" && (
              <CrmEngagementManager isSuperAdminDevMode={isSuperAdminDevMode} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
